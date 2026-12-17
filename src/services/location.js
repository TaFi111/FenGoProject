import * as Location from "expo-location";
import { GEO_34_COLLECTIONS } from "../../data/geo34";

function normalizeStr(s = "") {
  return s
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d");
}

function findNearestProvinceByCoords(latitude, longitude) {
  let closest = null;
  let bestDist = Infinity;

  for (const geo of GEO_34_COLLECTIONS) {
    if (!geo.coords) continue;
    const dLat = geo.coords.lat - latitude;
    const dLng = geo.coords.lng - longitude;
    const dist = dLat * dLat + dLng * dLng;
    if (dist < bestDist) {
      bestDist = dist;
      closest = geo;
    }
  }
  return closest;
}

export function matchProvinceFromPlaceName(placeName = "") {
  const norm = normalizeStr(placeName);
  if (!norm) return null;

  return (
    GEO_34_COLLECTIONS.find((g) => {
      const gNorm = normalizeStr(g.name).replace(/^tp\.\s*/, "");
      return norm.includes(gNorm) || gNorm.includes(norm);
    }) || null
  );
}

export async function getLocationPermissionStatus() {
  try {
    return await Location.getForegroundPermissionsAsync();
  } catch {
    return { granted: false, status: "undetermined" };
  }
}

export async function requestLocationPermission() {
  try {
    return await Location.requestForegroundPermissionsAsync();
  } catch {
    return { granted: false, status: "denied" };
  }
}

export async function fetchCurrentLocationContext() {
  try {
    const perm = await Location.getForegroundPermissionsAsync();
    if (!perm?.granted) return null;

    let pos = await Location.getLastKnownPositionAsync({
      maxAge: 1000 * 60 * 5,
    });
    if (!pos) {
      pos = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
    }
    if (!pos?.coords) return null;

    const { latitude, longitude } = pos.coords;
    let label = `${latitude.toFixed(2)}, ${longitude.toFixed(2)}`;
    let matchedProvince = null;

    try {
      const places = await Location.reverseGeocodeAsync({ latitude, longitude });
      if (places && places.length > 0) {
        const place = places[0];
        const district = place.subregion || place.district || place.city || "";
        const region = place.region || place.city || place.subregion || "";

        matchedProvince =
          matchProvinceFromPlaceName(region) ||
          matchProvinceFromPlaceName(place.city) ||
          matchProvinceFromPlaceName(place.subregion);

        const cleanParts = [district, region]
          .map((p) => (p || "").trim())
          .filter(Boolean)
          .filter((val, idx, arr) => arr.indexOf(val) === idx);

        if (cleanParts.length > 0) {
          label = cleanParts.slice(0, 2).join(", ");
        }
      }
    } catch {
      // Reverse geocoding can fail offline; fallback to nearest province
    }

    if (!matchedProvince) {
      matchedProvince = findNearestProvinceByCoords(latitude, longitude);
    }

    if (matchedProvince && label.includes(",")) {
      // Keep crisp District, Province format when possible
    } else if (matchedProvince && !matchedProvince.name.includes(",")) {
      label = matchedProvince.name;
    }

    return {
      latitude,
      longitude,
      label,
      provinceId: matchedProvince?.id || null,
      provinceName: matchedProvince?.name || null,
    };
  } catch {
    return null;
  }
}
