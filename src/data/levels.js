import { COLORS } from "../theme/tokens";

export const LEVEL_TIERS = [
  {
    level: 1,
    minXp: 0,
    title: "Tân Binh Fen",
    frameColor: "#4D8B55",
    perk: "Khung thẻ Xanh Lá cơ bản",
  },
  {
    level: 2,
    minXp: 120,
    title: "Người Dạo Phố",
    frameColor: "#3D839E",
    perk: "Mở khóa khung thẻ Xanh Dương Phố",
  },
  {
    level: 3,
    minXp: 300,
    title: "Thợ Săn Ngõ Hẻm",
    frameColor: COLORS.terracotta,
    perk: "Mở khóa khung Story Đất Nung",
  },
  {
    level: 4,
    minXp: 600,
    title: "Lữ Khách Bản Đồ",
    frameColor: COLORS.gold,
    perk: "Mở khóa viền Avatar Vàng Rực",
  },
  {
    level: 5,
    minXp: 1000,
    title: "Chuyên Gia Vùng Miền",
    frameColor: "#D97706",
    perk: "Mở khóa khung Huyền Thoại Hổ Phách",
  },
  {
    level: 6,
    minXp: 1500,
    title: "Bậc Thầy Việt Nam",
    frameColor: "#F59E0B",
    perk: "Danh hiệu tối thượng của FenGo",
  },
];

export function getLevelInfo(totalXp = 0) {
  let current = LEVEL_TIERS[0];
  let next = LEVEL_TIERS[1] || null;

  for (let i = 0; i < LEVEL_TIERS.length; i++) {
    if (totalXp >= LEVEL_TIERS[i].minXp) {
      current = LEVEL_TIERS[i];
      next = LEVEL_TIERS[i + 1] || null;
    }
  }

  const minXp = current.minXp;
  const nextMinXp = next ? next.minXp : current.minXp;
  const span = Math.max(1, nextMinXp - minXp);
  const progress = next ? Math.min(1, Math.max(0, (totalXp - minXp) / span)) : 1;

  return {
    level: current.level,
    title: current.title,
    frameColor: current.frameColor,
    perk: current.perk,
    currentXp: totalXp,
    minXp,
    nextMinXp,
    isMaxLevel: !next,
    progress,
  };
}
