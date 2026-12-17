const API_KEYS = [
  process.env.EXPO_PUBLIC_GEMINI_API_KEY,
].filter(Boolean);

const MODEL = "gemini-3.5-flash-lite";
const memoryCache = new Map();

function buildCacheKey(base64Image, userText, gpsTag = "") {
  const cleanText = userText.trim().toLowerCase().replace(/\s+/g, " ");
  const len = base64Image.length;
  const sample =
    base64Image.slice(0, 80) +
    base64Image.slice(Math.floor(len / 2), Math.floor(len / 2) + 80) +
    base64Image.slice(-80);
  return `${cleanText}::${gpsTag}::${len}::${sample}`;
}

async function callGeminiWithKey(apiKey, base64Image, userText, gpsInfo = null) {
  const URL = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${apiKey}`;

  const gpsContext = gpsInfo
    ? `Tọa độ GPS lúc chụp: lat=${gpsInfo.latitude}, lng=${gpsInfo.longitude}.`
    : "Không có dữ liệu GPS.";

  const prompt = `
    Bạn là trọng tài của ứng dụng sưu tầm đời thực FenGo tại Việt Nam.
    Người dùng chụp bức ảnh này và nhập mô tả: "${userText}".
    ${gpsContext}

    Nhiệm vụ:
    1. Kiểm tra ảnh có khớp với mô tả không (nới lỏng ngữ nghĩa: chấp nhận từ địa phương, tiếng lóng, cách gọi gần nghĩa như "bún bò" cho "bún bò Huế", "ghế cóc" cho "ghế nhựa cóc", góc chụp thực tế; chỉ từ chối nếu ảnh hoàn toàn sai lệch với mô tả).
    2. Phân loại "category":
       - "easy": vật thể đời thường (ghế nhựa, bàn inox, xe máy, ô tô, ly cà phê, biển số nhà, chó/mèo...).
       - "street": văn hóa đường phố (xe kẹo kéo, xe bánh mì, xe nước mía, biển hiệu vẽ tay, gạch bông, nhà cổ, cây cổ thụ...).
       - "food_signature": món ăn/đồ uống đặc sản vùng miền Việt Nam (phở, bún bò, mì quảng, cơm tấm, bánh xèo...).
       - "geo_signature": cảnh quan/công trình/địa danh đặc trưng của một tỉnh/thành phố tại Việt Nam.
    3. Nếu nhận ra địa điểm đặc trưng của một tỉnh/thành phố Việt Nam, set "isGeoSignature": true và ghi tên tỉnh/thành vào "detectedProvince" (nếu không rõ thì để "").
    4. Đánh giá độ chắc chắn về địa điểm: "high" | "medium" | "low".
    5. Kiểm tra trong ảnh có xuất hiện biển số xe (xe máy/ô tô) rõ ràng không -> "hasLicensePlate": true/false.

    Trả về đúng định dạng JSON:
    {
      "isMatch": true hoặc false,
      "standardName": "Tên chuẩn hóa ngắn gọn",
      "category": "easy | street | food_signature | geo_signature",
      "isGeoSignature": true hoặc false,
      "detectedProvince": "Tên tỉnh/thành phố hoặc rỗng",
      "geoConfidence": "high | medium | low",
      "hasLicensePlate": true hoặc false,
      "reason": "Giải thích ngắn gọn 1 câu bằng tiếng Việt"
    }
  `;

  const response = await fetch(URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [
        {
          parts: [
            { text: prompt },
            {
              inline_data: {
                mime_type: "image/jpeg",
                data: base64Image,
              },
            },
          ],
        },
      ],
      generationConfig: {
        responseMimeType: "application/json",
        temperature: 0.2,
      },
    }),
  });

  const data = await response.json();
  return { ok: response.ok, status: response.status, data };
}

export async function verifyImageWithText(base64Image, userText, gpsInfo = null) {
  const cleanText = userText.trim();
  const gpsTag = gpsInfo
    ? `${gpsInfo.latitude.toFixed(2)},${gpsInfo.longitude.toFixed(2)}`
    : "no_gps";
  const cacheKey = buildCacheKey(base64Image, cleanText, gpsTag);

  if (memoryCache.has(cacheKey)) {
    return { ...memoryCache.get(cacheKey), fromCache: true };
  }

  let hitQuotaLimit = false;

  for (const key of API_KEYS) {
    if (!key || key.startsWith("YOUR_")) continue;

    try {
      const { ok, status, data } = await callGeminiWithKey(
        key,
        base64Image,
        cleanText,
        gpsInfo
      );

      if (ok) {
        const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
        const parsed = JSON.parse(rawText);
        const isMatch = Boolean(parsed.isMatch);
        const result = {
          isMatch,
          standardName: parsed.standardName || cleanText,
          category: parsed.category || "easy",
          isGeoSignature: Boolean(parsed.isGeoSignature),
          detectedProvince: parsed.detectedProvince || "",
          geoConfidence: parsed.geoConfidence || "low",
          hasLicensePlate: Boolean(parsed.hasLicensePlate),
          status: "verified",
          reason: isMatch
            ? parsed.reason || "Đã xác nhận thẻ hợp lệ!"
            : `Ảnh chưa khớp với '${cleanText}' — thử chụp lại hoặc sửa mô tả nhé`,
        };

        if (result.isMatch) {
          memoryCache.set(cacheKey, result);
        }
        return result;
      }

      const errMsg = (data?.error?.message || "").toLowerCase();
      if (
        status === 429 ||
        errMsg.includes("quota") ||
        errMsg.includes("limit") ||
        errMsg.includes("resource_exhausted")
      ) {
        hitQuotaLimit = true;
        continue;
      }

      return {
        isMatch: false,
        standardName: "",
        category: "lỗi API",
        isGeoSignature: false,
        detectedProvince: "",
        geoConfidence: "low",
        status: "error",
        reason: data?.error?.message || "Lỗi gọi AI, thử lại nhé!",
      };
    } catch (error) {
      console.log("Verify error:", error);
    }
  }

  if (hitQuotaLimit) {
    return {
      isMatch: true,
      standardName: cleanText,
      category: "easy",
      isGeoSignature: false,
      detectedProvince: "",
      geoConfidence: "low",
      status: "pending",
      reason: "AI đang tạm chạm giới hạn lượt — thẻ đã được đưa vào hàng chờ duyệt tự động!",
    };
  }

  return {
    isMatch: false,
    standardName: "",
    category: "lỗi xử lý",
    isGeoSignature: false,
    detectedProvince: "",
    geoConfidence: "low",
    status: "error",
    reason: "Không thể kết nối AI lúc này, thử lại sau nhé!",
  };
}