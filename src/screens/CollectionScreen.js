import React, { useMemo, useState } from "react";
import {
  Alert,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import * as MediaLibrary from "expo-media-library";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { GEO_34_COLLECTIONS, GEO_BADGES } from "../../data/geo34";
import { MASTER_COLLECTIONS } from "../../data/collections";
import VietnamFogMap from "../components/VietnamFogMap";
import { FadeSlideView, ScalePressable } from "../components/MotionPrimitives";
import { COLORS, FONT_FAMILY, TIER_META } from "../theme/tokens";

const CARD_TIERS = [
  { key: "all", label: "Tất cả" },
  { key: "easy", label: "Hạng Dễ" },
  { key: "street", label: "Trung bình" },
  { key: "food_signature", label: "Ẩm thực" },
];

const REGIONS = ["Tất cả", "Miền Bắc", "Miền Trung", "Tây Nguyên", "Miền Nam"];

function CardVectorIcon({ item, size = 30, color = COLORS.cream }) {
  if (item?.iconLib === "mci" && item?.iconName) {
    return (
      <MaterialCommunityIcons
        name={item.iconName}
        size={size}
        color={color}
      />
    );
  }
  return (
    <Ionicons
      name={item?.iconName || "bookmark-outline"}
      size={size}
      color={color}
    />
  );
}

export default function CollectionScreen({
  geoAlbums = {},
  cardCollections = {},
  spawnProvinceId = null,
  currentLocationProvinceId = null,
  totalXP = 0,
  mediaPerm,
  requestMediaPerm,
  onGoToCamera,
}) {
  const insets = useSafeAreaInsets();
  const [subTab, setSubTab] = useState("cards");
  const [tierFilter, setTierFilter] = useState("all");
  const [regionFilter, setRegionFilter] = useState("Tất cả");

  const [modalTarget, setModalTarget] = useState(null);
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [savingImage, setSavingImage] = useState(false);

  const unlockedProvincesCount = useMemo(
    () =>
      GEO_34_COLLECTIONS.filter(
        (g) => (geoAlbums[g.id]?.photos?.length || 0) > 0
      ).length,
    [geoAlbums]
  );

  const mapPercent = Math.round((unlockedProvincesCount / 34) * 100);

  const allCards = useMemo(() => {
    const presetIds = new Set(MASTER_COLLECTIONS.map((c) => c.id));
    const customCards = Object.values(cardCollections)
      .filter((c) => c && !presetIds.has(c.id))
      .map((c) => ({
        id: c.id,
        name: c.name,
        iconName: c.iconName || "bookmark-outline",
        iconLib: c.iconLib,
        tier: c.tier || "easy",
        tierLabel: TIER_META[c.tier]?.label || "Hạng Dễ",
        xp: c.xp || 15,
        hint: "Thẻ sưu tầm tự do",
      }));
    return [...MASTER_COLLECTIONS, ...customCards];
  }, [cardCollections]);

  const filteredCards = useMemo(() => {
    if (tierFilter === "all") return allCards;
    return allCards.filter((c) => c.tier === tierFilter);
  }, [allCards, tierFilter]);

  const filteredProvinces = useMemo(() => {
    if (regionFilter === "Tất cả") return GEO_34_COLLECTIONS;
    return GEO_34_COLLECTIONS.filter((g) => g.region === regionFilter);
  }, [regionFilter]);

  const unlockedCardsCount = useMemo(
    () =>
      allCards.filter((c) => (cardCollections[c.id]?.photos?.length || 0) > 0)
        .length,
    [allCards, cardCollections]
  );

  const openProvinceModal = (geo) => {
    const photos = geoAlbums[geo.id]?.photos || [];
    setModalTarget({ type: "province", item: geo, photos });
    setActivePhotoIdx(0);
  };

  const openCardModal = (card) => {
    const photos = cardCollections[card.id]?.photos || [];
    setModalTarget({ type: "card", item: card, photos });
    setActivePhotoIdx(0);
  };

  const handleDownloadPhoto = async (uri) => {
    if (savingImage || !uri) return;
    try {
      setSavingImage(true);
      let perm = mediaPerm;
      if (!perm?.granted) {
        perm = await requestMediaPerm();
      }
      if (!perm?.granted) {
        Alert.alert(
          "Thiếu quyền Thư viện ảnh",
          "Cần cấp quyền lưu ảnh để tải ảnh về máy."
        );
        return;
      }
      await MediaLibrary.saveToLibraryAsync(uri);
      Alert.alert("Đã lưu ảnh", "Ảnh đã được lưu về thư viện máy.");
    } catch {
      Alert.alert("Lỗi lưu ảnh", "Không thể lưu ảnh lúc này, thử lại nhé.");
    } finally {
      setSavingImage(false);
    }
  };

  const modalPhotos = modalTarget?.photos || [];
  const activePhoto = modalPhotos[activePhotoIdx] || null;

  return (
    <View style={[styles.container, { paddingTop: insets.top + 10 }]}>
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.headerTitle}>Bộ sưu tập</Text>
          <Text style={styles.headerSub}>
            {unlockedCardsCount}/{allCards.length} thẻ đã sưu tầm
          </Text>
        </View>
        <View style={styles.xpPill}>
          <Ionicons name="flash" size={14} color={COLORS.gold} />
          <Text style={styles.xpPillText}>{totalXP} XP</Text>
        </View>
      </View>

      <View style={styles.switcher}>
        <TouchableOpacity
          style={[styles.switchBtn, subTab === "cards" && styles.switchBtnActive]}
          onPress={() => setSubTab("cards")}
        >
          <Text
            style={[
              styles.switchText,
              subTab === "cards" && styles.switchTextActive,
            ]}
          >
            Thẻ sưu tầm ({unlockedCardsCount})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.switchBtn, subTab === "map" && styles.switchBtnActive]}
          onPress={() => setSubTab("map")}
        >
          <Text
            style={[
              styles.switchText,
              subTab === "map" && styles.switchTextActive,
            ]}
          >
            Bản đồ ({mapPercent}%)
          </Text>
        </TouchableOpacity>
      </View>

      {subTab === "cards" ? (
        <ScrollView contentContainerStyle={styles.scrollBody}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipRow}
          >
            {CARD_TIERS.map((t) => {
              const active = tierFilter === t.key;
              return (
                <TouchableOpacity
                  key={t.key}
                  style={[styles.filterChip, active && styles.filterChipActive]}
                  onPress={() => setTierFilter(t.key)}
                >
                  <Text
                    style={[
                      styles.filterChipText,
                      active && styles.filterChipTextActive,
                    ]}
                  >
                    {t.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          <FadeSlideView delay={40} style={styles.grid}>
            {filteredCards.map((card) => {
              const entry = cardCollections[card.id];
              const photos = entry?.photos || [];
              const unlocked = photos.length > 0;
              const tier = TIER_META[card.tier] || TIER_META.easy;

              return (
                <ScalePressable
                  key={card.id}
                  style={[
                    styles.itemCard,
                    unlocked
                      ? { borderColor: tier.frameColor, borderWidth: 3 }
                      : styles.itemCardLocked,
                  ]}
                  contentStyle={{ width: "100%", alignItems: "center" }}
                  onPress={() => openCardModal(card)}
                  scaleTo={0.96}
                >
                  {unlocked ? (
                    <View style={styles.coverWrap}>
                      <Image
                        source={{ uri: photos[0].uri }}
                        style={styles.coverImg}
                      />
                      <View style={styles.countPill}>
                        <Text style={styles.countPillText}>×{photos.length}</Text>
                      </View>
                    </View>
                  ) : (
                    <View style={styles.lockedThumb}>
                      <CardVectorIcon
                        item={card}
                        size={30}
                        color={COLORS.inkOnDarkMuted}
                      />
                    </View>
                  )}

                  <Text
                    style={[
                      styles.cardName,
                      unlocked && { color: COLORS.espresso },
                    ]}
                    numberOfLines={1}
                  >
                    {card.name}
                  </Text>

                  <View
                    style={[
                      styles.miniTierBadge,
                      { backgroundColor: tier.bgColor },
                    ]}
                  >
                    <Text
                      style={[
                        styles.miniTierText,
                        { color: tier.id === "easy" ? tier.textColor : tier.color },
                      ]}
                    >
                      {tier.label} • +{card.xp} XP
                    </Text>
                  </View>
                </ScalePressable>
              );
            })}
          </FadeSlideView>
        </ScrollView>
      ) : (
        <ScrollView contentContainerStyle={styles.scrollBody}>
          <FadeSlideView delay={40} style={styles.mapPanel}>
            <View style={styles.mapPanelHeader}>
              <Text style={styles.sectionTitle}>Bản đồ</Text>
              <Text style={styles.percentBadge}>{unlockedProvincesCount}/34</Text>
            </View>
            <VietnamFogMap
              mode="explore"
              geoAlbums={geoAlbums}
              spawnProvinceId={spawnProvinceId}
              currentLocationProvinceId={currentLocationProvinceId}
              onPressProvince={openProvinceModal}
            />
            <Text style={styles.mapHint}>Chạm vào tỉnh để xem ảnh</Text>
          </FadeSlideView>

          <View style={styles.badgesRow}>
            {GEO_BADGES.map((badge) => {
              const achieved = unlockedProvincesCount >= badge.target;
              return (
                <View
                  key={badge.id}
                  style={[
                    styles.badgeCard,
                    achieved ? styles.badgeAchieved : styles.badgeLocked,
                  ]}
                >
                  <Ionicons
                    name={achieved ? badge.iconName : "lock-closed-outline"}
                    size={22}
                    color={achieved ? badge.color : COLORS.inkOnDarkMuted}
                    style={{ marginBottom: 4 }}
                  />
                  <Text
                    style={[
                      styles.badgeTitle,
                      achieved && { color: COLORS.espresso },
                    ]}
                    numberOfLines={1}
                  >
                    {badge.title}
                  </Text>
                  <Text style={styles.badgeProgress}>
                    {Math.min(unlockedProvincesCount, badge.target)}/{badge.target}
                  </Text>
                </View>
              );
            })}
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipRow}
          >
            {REGIONS.map((reg) => {
              const active = regionFilter === reg;
              return (
                <TouchableOpacity
                  key={reg}
                  style={[styles.filterChip, active && styles.filterChipActive]}
                  onPress={() => setRegionFilter(reg)}
                >
                  <Text
                    style={[
                      styles.filterChipText,
                      active && styles.filterChipTextActive,
                    ]}
                  >
                    {reg}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          <View style={styles.grid}>
            {filteredProvinces.map((geo) => {
              const photos = geoAlbums[geo.id]?.photos || [];
              const hasPhotos = photos.length > 0;
              const isSpawn = geo.id === spawnProvinceId;

              return (
                <ScalePressable
                  key={geo.id}
                  style={[
                    styles.itemCard,
                    hasPhotos
                      ? { borderColor: COLORS.gold, borderWidth: 3 }
                      : styles.itemCardLocked,
                  ]}
                  contentStyle={{ width: "100%", alignItems: "center" }}
                  onPress={() => openProvinceModal(geo)}
                  scaleTo={0.96}
                >
                  {hasPhotos ? (
                    <View style={styles.coverWrap}>
                      <Image
                        source={{ uri: photos[0].uri }}
                        style={styles.coverImg}
                      />
                      <View style={styles.countPill}>
                        <Text style={styles.countPillText}>×{photos.length}</Text>
                      </View>
                    </View>
                  ) : (
                    <View style={styles.lockedThumb}>
                      <Ionicons
                        name={isSpawn ? "home-outline" : "location-outline"}
                        size={28}
                        color={isSpawn ? COLORS.terracotta : COLORS.inkOnDarkMuted}
                      />
                    </View>
                  )}

                  <Text
                    style={[
                      styles.cardName,
                      hasPhotos && { color: COLORS.espresso },
                    ]}
                    numberOfLines={1}
                  >
                    {geo.name}
                  </Text>
                  <Text
                    style={[
                      styles.provinceSub,
                      hasPhotos && { color: COLORS.terracottaDark },
                    ]}
                    numberOfLines={1}
                  >
                    {hasPhotos
                      ? "Đã mở"
                      : isSpawn
                      ? "Điểm Spawn"
                      : `${geo.region} • +${geo.xp} XP`}
                  </Text>
                </ScalePressable>
              );
            })}
          </View>
        </ScrollView>
      )}

      {/* Unified Album Detail Modal */}
      <Modal
        visible={Boolean(modalTarget)}
        animationType="slide"
        transparent
        onRequestClose={() => setModalTarget(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <View style={{ flex: 1 }}>
                <Text style={styles.modalTitle}>{modalTarget?.item?.name}</Text>
                <Text style={styles.modalSub}>
                  {modalTarget?.type === "province"
                    ? `${modalTarget.item.region} • ${modalTarget.item.landmark}`
                    : modalTarget?.item?.hint || "Bộ sưu tập FenGo"}
                </Text>
              </View>
              <TouchableOpacity
                style={styles.closeBtn}
                onPress={() => setModalTarget(null)}
              >
                <Ionicons name="close" size={20} color={COLORS.espresso} />
              </TouchableOpacity>
            </View>

            {modalPhotos.length === 0 ? (
              <View style={styles.emptyBox}>
                <View style={styles.emptyIconCircle}>
                  {modalTarget?.type === "province" ? (
                    <Ionicons
                      name="map-outline"
                      size={32}
                      color={COLORS.terracotta}
                    />
                  ) : (
                    <CardVectorIcon
                      item={modalTarget?.item}
                      size={32}
                      color={COLORS.terracotta}
                    />
                  )}
                </View>
                <Text style={styles.emptyTitle}>
                  Chưa có ảnh ở {modalTarget?.item?.name}
                </Text>
                <Text style={styles.emptyDesc}>
                  Chụp ảnh kèm mô tả để nhận thẻ này (+{modalTarget?.item?.xp} XP).
                </Text>
                <ScalePressable
                  style={styles.goCamBtn}
                  onPress={() => {
                    setModalTarget(null);
                    onGoToCamera();
                  }}
                >
                  <Text style={styles.goCamText}>Mở Camera</Text>
                </ScalePressable>
              </View>
            ) : (
              <View style={{ alignItems: "center" }}>
                {activePhoto && (
                  <>
                    <Image
                      source={{ uri: activePhoto.uri }}
                      style={styles.modalPhoto}
                    />
                    <Text style={styles.photoCaption}>
                      {activePhoto.caption}
                    </Text>
                    <Text style={styles.photoMeta}>
                      Chụp lúc: {activePhoto.capturedAt}
                    </Text>

                    <ScalePressable
                      style={styles.downloadBtn}
                      contentStyle={{
                        flexDirection: "row",
                        alignItems: "center",
                        gap: 8,
                      }}
                      onPress={() => handleDownloadPhoto(activePhoto.uri)}
                      disabled={savingImage}
                    >
                      <Ionicons
                        name="download-outline"
                        size={18}
                        color={COLORS.white}
                      />
                      <Text style={styles.downloadText}>
                        {savingImage
                          ? "Đang lưu về máy..."
                          : "Tải ảnh về điện thoại"}
                      </Text>
                    </ScalePressable>
                  </>
                )}

                {modalPhotos.length > 1 && (
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.thumbRow}
                  >
                    {modalPhotos.map((p, idx) => (
                      <TouchableOpacity
                        key={p.id}
                        onPress={() => setActivePhotoIdx(idx)}
                        style={[
                          styles.thumbWrap,
                          idx === activePhotoIdx && styles.thumbActive,
                        ]}
                      >
                        <Image source={{ uri: p.uri }} style={styles.thumbImg} />
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                )}
              </View>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.espresso,
    paddingHorizontal: 18,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  headerTitle: {
    color: COLORS.cream,
    fontSize: 24,
    lineHeight: 30,
    fontFamily: FONT_FAMILY.displayExtraBold,
  },
  headerSub: {
    color: COLORS.inkOnDarkMuted,
    fontSize: 12,
    fontFamily: FONT_FAMILY.bodySemiBold,
    marginTop: 2,
  },
  xpPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: COLORS.espressoSurface,
    borderWidth: 1.5,
    borderColor: COLORS.gold,
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 9999,
  },
  xpPillText: {
    color: COLORS.gold,
    fontFamily: FONT_FAMILY.bodyBold,
    fontSize: 13,
  },
  switcher: {
    flexDirection: "row",
    backgroundColor: COLORS.espressoSurface,
    borderRadius: 18,
    padding: 4,
    marginBottom: 12,
  },
  switchBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 14,
    alignItems: "center",
  },
  switchBtnActive: {
    backgroundColor: COLORS.terracotta,
  },
  switchText: {
    color: COLORS.inkOnDarkMuted,
    fontFamily: FONT_FAMILY.bodyBold,
    fontSize: 13,
  },
  switchTextActive: {
    color: COLORS.white,
  },
  scrollBody: {
    paddingBottom: 24,
  },
  chipRow: {
    gap: 8,
    paddingBottom: 12,
  },
  filterChip: {
    backgroundColor: COLORS.espressoSurface,
    borderWidth: 1,
    borderColor: COLORS.espressoStroke,
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: 9999,
  },
  filterChipActive: {
    backgroundColor: COLORS.cream,
    borderColor: COLORS.cream,
  },
  filterChipText: {
    color: COLORS.cream,
    fontSize: 12,
    fontFamily: FONT_FAMILY.bodyBold,
  },
  filterChipTextActive: {
    color: COLORS.espresso,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  itemCard: {
    width: "48.2%",
    backgroundColor: COLORS.cream,
    borderRadius: 24,
    padding: 10,
    marginBottom: 12,
    alignItems: "center",
  },
  itemCardLocked: {
    backgroundColor: COLORS.espressoSurface,
    borderWidth: 1.5,
    borderColor: COLORS.espressoStroke,
  },
  coverWrap: {
    width: "100%",
    position: "relative",
    marginBottom: 8,
  },
  coverImg: {
    width: "100%",
    height: 116,
    borderRadius: 16,
  },
  countPill: {
    position: "absolute",
    top: 6,
    right: 6,
    backgroundColor: "rgba(42, 27, 18, 0.85)",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  countPillText: {
    color: COLORS.cream,
    fontSize: 11,
    fontFamily: FONT_FAMILY.bodyBold,
  },
  lockedThumb: {
    width: "100%",
    height: 116,
    borderRadius: 16,
    backgroundColor: COLORS.espressoMuted,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  cardName: {
    fontSize: 14,
    fontFamily: FONT_FAMILY.displayBold,
    color: COLORS.cream,
    textAlign: "center",
  },
  miniTierBadge: {
    marginTop: 5,
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 9999,
  },
  miniTierText: {
    fontSize: 10.5,
    fontFamily: FONT_FAMILY.bodyBold,
  },
  provinceSub: {
    fontSize: 11,
    fontFamily: FONT_FAMILY.bodyBold,
    color: COLORS.gold,
    marginTop: 3,
  },
  mapPanel: {
    backgroundColor: COLORS.espressoSurface,
    borderRadius: 28,
    padding: 14,
    borderWidth: 1.5,
    borderColor: COLORS.espressoStroke,
    marginBottom: 14,
  },
  mapPanelHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  sectionTitle: {
    color: COLORS.cream,
    fontSize: 16,
    fontFamily: FONT_FAMILY.displayBold,
  },
  percentBadge: {
    color: COLORS.espresso,
    backgroundColor: COLORS.gold,
    fontSize: 12,
    fontFamily: FONT_FAMILY.bodyBold,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 9999,
  },
  mapHint: {
    color: COLORS.inkOnDarkMuted,
    fontSize: 11.5,
    fontFamily: FONT_FAMILY.bodySemiBold,
    textAlign: "center",
    marginTop: 4,
  },
  badgesRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 14,
  },
  badgeCard: {
    flex: 1,
    borderRadius: 18,
    padding: 10,
    alignItems: "center",
    borderWidth: 1.5,
  },
  badgeAchieved: {
    backgroundColor: COLORS.cream,
    borderColor: COLORS.gold,
  },
  badgeLocked: {
    backgroundColor: COLORS.espressoSurface,
    borderColor: COLORS.espressoStroke,
    opacity: 0.78,
  },
  badgeTitle: {
    fontSize: 11,
    fontFamily: FONT_FAMILY.bodyBold,
    color: COLORS.inkOnDarkMuted,
    textAlign: "center",
  },
  badgeProgress: {
    fontSize: 11,
    fontFamily: FONT_FAMILY.bodyBold,
    color: COLORS.terracotta,
    marginTop: 2,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(20, 11, 7, 0.85)",
    justifyContent: "center",
    paddingHorizontal: 18,
  },
  modalCard: {
    backgroundColor: COLORS.cream,
    borderRadius: 32,
    padding: 20,
    borderWidth: 2,
    borderColor: COLORS.espresso,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
    gap: 10,
  },
  modalTitle: {
    color: COLORS.espresso,
    fontSize: 21,
    fontFamily: FONT_FAMILY.displayExtraBold,
  },
  modalSub: {
    color: COLORS.inkSecondary,
    fontSize: 12,
    fontFamily: FONT_FAMILY.bodySemiBold,
    marginTop: 2,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.creamSoft,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyBox: {
    alignItems: "center",
    paddingVertical: 18,
    gap: 8,
  },
  emptyIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: COLORS.creamSoft,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 4,
  },
  emptyTitle: {
    fontSize: 17,
    fontFamily: FONT_FAMILY.displayBold,
    color: COLORS.espresso,
    textAlign: "center",
  },
  emptyDesc: {
    fontSize: 13,
    fontFamily: FONT_FAMILY.bodySemiBold,
    color: COLORS.inkSecondary,
    textAlign: "center",
    lineHeight: 19,
    paddingHorizontal: 10,
  },
  goCamBtn: {
    marginTop: 10,
    backgroundColor: COLORS.terracotta,
    paddingVertical: 12,
    paddingHorizontal: 22,
    borderRadius: 9999,
  },
  goCamText: {
    color: COLORS.white,
    fontFamily: FONT_FAMILY.displayBold,
    fontSize: 15,
  },
  modalPhoto: {
    width: "100%",
    height: 250,
    borderRadius: 22,
    marginBottom: 10,
  },
  photoCaption: {
    fontSize: 18,
    fontFamily: FONT_FAMILY.displayExtraBold,
    color: COLORS.espresso,
  },
  photoMeta: {
    fontSize: 12,
    fontFamily: FONT_FAMILY.bodySemiBold,
    color: COLORS.inkSecondary,
    marginTop: 2,
    marginBottom: 12,
  },
  downloadBtn: {
    backgroundColor: COLORS.terracotta,
    paddingVertical: 12,
    borderRadius: 9999,
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
  downloadText: {
    color: COLORS.white,
    fontFamily: FONT_FAMILY.displayBold,
    fontSize: 15,
  },
  thumbRow: {
    marginTop: 12,
    gap: 8,
  },
  thumbWrap: {
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "transparent",
    overflow: "hidden",
  },
  thumbActive: {
    borderColor: COLORS.terracotta,
  },
  thumbImg: {
    width: 52,
    height: 52,
  },
});
