export const COLORS = {
  espresso: "#2A1B12",
  espressoSurface: "#3D291D",
  espressoMuted: "#3D291D",
  espressoStroke: "#6E4F3A",

  cream: "#FFF3DC",
  creamBright: "#FFF9EE",
  creamSoft: "#F3E2C4",
  white: "#FFFFFF",

  terracotta: "#DD5F2A",
  terracottaDark: "#B84718",
  gold: "#E0A82E",
  goldSoft: "#FDF3D0",

  ink: "#2A1B12",
  inkSecondary: "#6B5444",
  inkMuted: "#8A7F78",
  inkOnDarkMuted: "#C7B8AC",

  errorRed: "#D64550",
  errorText: "#B84718",
  errorBg: "#FDE2E1",
  errorBorder: "#D64550",

  easyGreen: "#5A9E65",
  easyText: "#2E5E35",
  easyBg: "#E8F5E9",
  streetTeal: "#3A8FAF",
  streetBg: "#E3F2F7",
  foodOrange: "#DD5F2A",
  foodBg: "#FFF3DC",
  geoGold: "#E0A82E",
  geoBg: "#FDF3D0",
};

export const FONT_FAMILY = {
  displayBold: "Baloo2_700Bold",
  displayExtraBold: "Baloo2_800ExtraBold",
  bodySemiBold: "Nunito_600SemiBold",
  bodyBold: "Nunito_700Bold",
};

export const TIER_META = {
  easy: {
    id: "easy",
    label: "Hạng Dễ",
    shortLabel: "Đời thường",
    color: COLORS.easyGreen,
    textColor: COLORS.easyText,
    bgColor: COLORS.easyBg,
    frameColor: COLORS.easyGreen,
    defaultXp: 15,
  },
  street: {
    id: "street",
    label: "Trung bình",
    shortLabel: "Phố xá",
    color: COLORS.streetTeal,
    textColor: "#FFFFFF",
    bgColor: COLORS.streetBg,
    frameColor: COLORS.streetTeal,
    defaultXp: 45,
  },
  food_signature: {
    id: "food_signature",
    label: "Đặc sản",
    shortLabel: "Ẩm thực",
    color: COLORS.foodOrange,
    textColor: "#FFFFFF",
    bgColor: COLORS.foodBg,
    frameColor: COLORS.foodOrange,
    defaultXp: 65,
  },
  geo_signature: {
    id: "geo_signature",
    label: "Địa lý Tỉnh",
    shortLabel: "Địa danh",
    color: COLORS.geoGold,
    textColor: COLORS.espresso,
    bgColor: COLORS.geoBg,
    frameColor: COLORS.gold,
    defaultXp: 65,
  },
};

export const RADII = {
  pill: 9999,
  card: 32,
  cardMd: 24,
  input: 9999,
  chip: 9999,
};

export const FONTS = {
  title: {
    fontFamily: FONT_FAMILY.displayExtraBold,
    letterSpacing: -0.3,
  },
  heading: {
    fontFamily: FONT_FAMILY.displayBold,
    letterSpacing: -0.2,
  },
  body: {
    fontFamily: FONT_FAMILY.bodySemiBold,
  },
  label: {
    fontFamily: FONT_FAMILY.bodyBold,
  },
};
