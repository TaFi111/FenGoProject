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
    1. Kiểm tra ảnh có khớp với mô tả không (chấp nhận từ địa phương, cách gọi gần nghĩa, góc chụp thực tế).
    2. Đánh giá xem đây có phải địa điểm/cảnh quan/công trình đặc trưng của một tỉnh/thành phố tại Việt Nam không (category = "geo_signature").
    3. Nếu nhận ra địa điểm đặc trưng của tỉnh/thành nào, ghi tên tỉnh/thành vào "detectedProvince" (nếu không rõ thì để "").
    4. Đánh giá độ chắc chắn về địa điểm: "high" | "medium" | "low".

    Trả về đúng định dạng JSON:
    {
      "isMatch": true hoặc false,
      "standardName": "Tên chuẩn hóa ngắn gọn",
      "category": "easy | street | food_signature | geo_signature",
      "isGeoSignature": true hoặc false,
      "detectedProvince": "Tên tỉnh/thành phố hoặc rỗng",
      "geoConfidence": "high | medium | low",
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
        const result = {
          isMatch: Boolean(parsed.isMatch),
          standardName: parsed.standardName || cleanText,
          category: parsed.category || "easy",
          isGeoSignature: Boolean(parsed.isGeoSignature),
          detectedProvince: parsed.detectedProvince || "",
          geoConfidence: parsed.geoConfidence || "low",
          status: "verified",
          reason: parsed.reason || "Đã kiểm tra xong.",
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