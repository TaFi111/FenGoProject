import { GEO_BADGES } from "../../data/geo34";

export function computeAchievements({
  unlockedProvincesCount = 0,
  totalCardsCount = 0,
  geoAlbums = {},
  cardCollections = {},
  spawnProvinceId = null,
}) {
  const unlockedCards = Object.values(cardCollections).filter(
    (c) => (c?.photos?.length || 0) > 0
  );

  const easyUnlocked = unlockedCards.filter((c) => c.tier === "easy").length;
  const streetUnlocked = unlockedCards.filter((c) => c.tier === "street").length;
  const foodUnlocked = unlockedCards.filter(
    (c) => c.tier === "food_signature"
  ).length;
  const hasSpawnExplore =
    Boolean(spawnProvinceId) &&
    ((geoAlbums[spawnProvinceId]?.photos?.length || 0) > 0 ||
      unlockedCards.some((c) =>
        c.photos?.some((p) => p.provinceId === spawnProvinceId)
      ));

  const customAchievements = [
    {
      id: "ach_first_card",
      iconName: "camera-outline",
      title: "Thẻ đầu tiên",
      subtitle: "Bắt thành công thẻ sưu tầm đầu tiên",
      progress: Math.min(totalCardsCount, 1),
      target: 1,
      unlocked: totalCardsCount >= 1,
      color: "#DD5F2A",
    },
    {
      id: "ach_spawn_home",
      iconName: "home-outline",
      title: "Khám phá Điểm Spawn",
      subtitle: "Mở khóa thẻ tại Điểm Spawn",
      progress: hasSpawnExplore ? 1 : 0,
      target: 1,
      unlocked: hasSpawnExplore,
      color: "#5A9E65",
    },
    {
      id: "ach_easy_hunter",
      iconName: "cube-outline",
      title: "Sưu tầm Hạng Dễ",
      subtitle: "Mở 3 thẻ Hạng Dễ khác nhau",
      progress: Math.min(easyUnlocked, 3),
      target: 3,
      unlocked: easyUnlocked >= 3,
      color: "#5A9E65",
    },
    {
      id: "ach_street_soul",
      iconName: "storefront-outline",
      title: "Sưu tầm Trung bình",
      subtitle: "Mở 3 thẻ Trung bình khác nhau",
      progress: Math.min(streetUnlocked, 3),
      target: 3,
      unlocked: streetUnlocked >= 3,
      color: "#3A8FAF",
    },
    {
      id: "ach_foodie",
      iconName: "restaurant-outline",
      title: "Sưu tầm Ẩm thực",
      subtitle: "Mở 2 món Đặc sản vùng miền",
      progress: Math.min(foodUnlocked, 2),
      target: 2,
      unlocked: foodUnlocked >= 2,
      color: "#DD5F2A",
    },
  ];

  const geoAchievements = GEO_BADGES.map((badge) => ({
    id: badge.id,
    iconName: badge.iconName,
    title: badge.title,
    subtitle: badge.subtitle,
    progress: Math.min(unlockedProvincesCount, badge.target),
    target: badge.target,
    unlocked: unlockedProvincesCount >= badge.target,
    color: badge.color,
  }));

  return [...customAchievements, ...geoAchievements];
}
