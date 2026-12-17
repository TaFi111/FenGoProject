import { GEO_34_COLLECTIONS } from "../../data/geo34";
import { MASTER_COLLECTIONS } from "../../data/collections";
import { TIER_META } from "../theme/tokens";

export function normalizeText(str = "") {
  return str
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/\s+/g, " ");
}

export function matchCaptureToCollections(aiRes, rawInput = "", gpsProvinceId = null) {
  const normSearch = normalizeText(
    `${aiRes.standardName || ""} ${rawInput} ${aiRes.detectedProvince || ""}`
  );
  const normDetected = normalizeText(aiRes.detectedProvince || "");

  // 1. Match 34-Province Geo collection
  let matchedGeo = GEO_34_COLLECTIONS.find((g) => {
    const normName = normalizeText(g.name).replace(/^tp\.\s*/, "");
    if (normDetected && (normName.includes(normDetected) || normDetected.includes(normName))) {
      return true;
    }
    return g.keywords.some((kw) => normSearch.includes(normalizeText(kw)));
  });

  if (!matchedGeo && aiRes.isGeoSignature && gpsProvinceId) {
    matchedGeo = GEO_34_COLLECTIONS.find((g) => g.id === gpsProvinceId) || null;
  }

  // 2. Match Master Collection card (Easy / Street / Food Signature)
  let matchedCard = MASTER_COLLECTIONS.find((c) => {
    const normName = normalizeText(c.name);
    if (normSearch.includes(normName)) return true;
    return c.keywords.some((kw) => normSearch.includes(normalizeText(kw)));
  });

  // Fallback: if AI matched it as a valid street/easy/food capture without hitting a preset keyword
  let resolvedTier = matchedCard?.tier || aiRes.category || "easy";
  if (!TIER_META[resolvedTier]) {
    resolvedTier = matchedGeo ? "geo_signature" : "easy";
  }

  if (!matchedCard && !matchedGeo) {
    const slug = normalizeText(aiRes.standardName || rawInput)
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_|_$/g, "")
      .slice(0, 24);
    const tierInfo = TIER_META[resolvedTier] || TIER_META.easy;
    matchedCard = {
      id: `custom_${resolvedTier}_${slug || Date.now()}`,
      name: aiRes.standardName || rawInput.trim(),
      iconName:
        resolvedTier === "food_signature"
          ? "restaurant-outline"
          : resolvedTier === "street"
          ? "storefront-outline"
          : "bookmark-outline",
      tier: resolvedTier,
      tierLabel: tierInfo.label,
      xp: tierInfo.defaultXp,
      isCustom: true,
    };
  } else if (!matchedCard && matchedGeo) {
    // Pure landmark photo -> create/link a geo card too if desired, or keep geoAlbum primary
    resolvedTier = "geo_signature";
  }

  return {
    matchedGeo,
    matchedCard,
    resolvedTier,
  };
}
