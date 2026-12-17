import React, { useMemo, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { GEO_34_COLLECTIONS } from "../../data/geo34";
import VietnamFogMap from "../components/VietnamFogMap";
import { FadeSlideView, ScalePressable } from "../components/MotionPrimitives";
import { COLORS, FONT_FAMILY } from "../theme/tokens";
import { normalizeText } from "../utils/matching";

export default function SpawnSelectScreen({
  initialProvinceId = "danang",
  currentLocationProvinceId = null,
  isEditMode = false,
  onConfirm,
  onCancel,
}) {
  const insets = useSafeAreaInsets();
  const [selectedId, setSelectedId] = useState(initialProvinceId || "danang");
  const [query, setQuery] = useState("");
  const [saving, setSaving] = useState(false);

  const selectedProvince = useMemo(
    () =>
      GEO_34_COLLECTIONS.find((g) => g.id === selectedId) ||
      GEO_34_COLLECTIONS.find((g) => g.id === "danang"),
    [selectedId]
  );

  const filteredProvinces = useMemo(() => {
    const q = normalizeText(query);
    if (!q) return [];
    return GEO_34_COLLECTIONS.filter(
      (g) =>
        normalizeText(g.name).includes(q) ||
        normalizeText(g.region).includes(q) ||
        g.keywords.some((kw) => normalizeText(kw).includes(q))
    ).slice(0, 6);
  }, [query]);

  const handleConfirm = async () => {
    if (saving || !selectedProvince) return;
    setSaving(true);
    try {
      await onConfirm(selectedProvince.id);
    } finally {
      setSaving(false);
    }
  };

  return (
    <View
      style={[
        styles.container,
        {
          paddingTop: insets.top + 12,
          paddingBottom: Math.max(insets.bottom, 20),
        },
      ]}
    >
      {isEditMode ? (
        <View style={styles.editTopBar}>
          <TouchableOpacity onPress={onCancel} style={styles.closeBtn}>
            <Ionicons name="close" size={22} color={COLORS.cream} />
          </TouchableOpacity>
          <Text style={styles.editHeaderText}>Đổi Điểm Spawn</Text>
          <View style={{ width: 36 }} />
        </View>
      ) : (
        <View style={styles.progressSection}>
          <Text style={styles.stepText}>2/3</Text>
          <View style={styles.progressRow}>
            <View style={[styles.stepBar, styles.stepBarActive]} />
            <View style={[styles.stepBar, styles.stepBarActive]} />
            <View style={styles.stepBar} />
          </View>
        </View>
      )}

      <FadeSlideView delay={50}>
        <Text style={styles.title}>Quê của bạn ở đâu?</Text>
      </FadeSlideView>

      <View style={styles.searchWrap}>
        <Ionicons name="search" size={18} color={COLORS.espresso} />
        <TextInput
          style={styles.searchInput}
          placeholder="Tìm tỉnh, thành phố…"
          placeholderTextColor={COLORS.inkMuted}
          value={query}
          onChangeText={setQuery}
        />
        {query.length > 0 && (
          <TouchableOpacity onPress={() => setQuery("")}>
            <Ionicons name="close-circle" size={18} color={COLORS.inkMuted} />
          </TouchableOpacity>
        )}
      </View>

      {filteredProvinces.length > 0 && (
        <View style={styles.dropdown}>
          <ScrollView keyboardShouldPersistTaps="handled" style={{ maxHeight: 190 }}>
            {filteredProvinces.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={[
                  styles.dropdownItem,
                  item.id === selectedId && styles.dropdownItemActive,
                ]}
                onPress={() => {
                  setSelectedId(item.id);
                  setQuery("");
                }}
              >
                <Text style={styles.dropdownName}>{item.name}</Text>
                <Text style={styles.dropdownRegion}>{item.region}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      <View style={styles.mapArea}>
        <VietnamFogMap
          mode="select"
          selectedProvinceId={selectedProvince?.id}
          currentLocationProvinceId={currentLocationProvinceId}
          onSelectProvince={(geo) => setSelectedId(geo.id)}
        />
      </View>

      <ScalePressable
        style={[styles.confirmBtn, saving && { opacity: 0.7 }]}
        onPress={handleConfirm}
        disabled={saving}
        haptic="medium"
      >
        <Text style={styles.confirmBtnText}>
          {saving ? "Đang lưu..." : "Chọn nơi này"}
        </Text>
      </ScalePressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.espresso,
    paddingHorizontal: 24,
    justifyContent: "space-between",
  },
  progressSection: {
    alignItems: "center",
    gap: 8,
    marginBottom: 8,
  },
  stepText: {
    color: COLORS.inkOnDarkMuted,
    fontSize: 14,
    lineHeight: 18,
    fontFamily: FONT_FAMILY.bodyBold,
  },
  progressRow: {
    flexDirection: "row",
    gap: 8,
    width: 160,
  },
  stepBar: {
    flex: 1,
    height: 10,
    borderRadius: 9999,
    backgroundColor: COLORS.espressoSurface,
  },
  stepBarActive: {
    backgroundColor: COLORS.terracotta,
  },
  editTopBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.espressoSurface,
    justifyContent: "center",
    alignItems: "center",
  },
  editHeaderText: {
    color: COLORS.cream,
    fontSize: 16,
    fontFamily: FONT_FAMILY.displayBold,
  },
  title: {
    color: COLORS.white,
    fontSize: 26,
    lineHeight: 32,
    fontFamily: FONT_FAMILY.displayExtraBold,
    textAlign: "center",
    letterSpacing: -0.25,
    marginBottom: 14,
  },
  searchWrap: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.cream,
    borderWidth: 2,
    borderColor: COLORS.espresso,
    borderRadius: 9999,
    paddingHorizontal: 18,
    height: 50,
    gap: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    fontFamily: FONT_FAMILY.bodySemiBold,
    color: COLORS.espresso,
  },
  dropdown: {
    backgroundColor: COLORS.creamBright,
    borderRadius: 20,
    marginTop: 6,
    paddingVertical: 6,
    borderWidth: 2,
    borderColor: COLORS.espressoStroke,
    zIndex: 20,
  },
  dropdownItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  dropdownItemActive: {
    backgroundColor: COLORS.foodBg,
  },
  dropdownName: {
    fontSize: 15,
    fontFamily: FONT_FAMILY.bodyBold,
    color: COLORS.espresso,
  },
  dropdownRegion: {
    fontSize: 12,
    fontFamily: FONT_FAMILY.bodySemiBold,
    color: COLORS.inkSecondary,
  },
  mapArea: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  confirmBtn: {
    backgroundColor: COLORS.terracotta,
    height: 56,
    borderRadius: 9999,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 6,
  },
  confirmBtnText: {
    color: COLORS.white,
    fontSize: 16,
    lineHeight: 24,
    fontFamily: FONT_FAMILY.displayBold,
  },
});
