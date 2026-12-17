import React from "react";
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { GEO_34_COLLECTIONS } from "../../data/geo34";
import { getLevelInfo } from "../data/levels";
import { computeAchievements } from "../data/achievements";
import VietnamFogMap from "../components/VietnamFogMap";
import {
  AnimatedProgressBar,
  FadeSlideView,
  ScalePressable,
} from "../components/MotionPrimitives";
import { COLORS, FONT_FAMILY } from "../theme/tokens";

export default function ProfileScreen({
  currentUser,
  geoAlbums = {},
  cardCollections = {},
  spawnProvinceId = null,
  currentLocationProvinceId = null,
  totalXP = 0,
  unlockedProvincesCount = 0,
  totalCardsCount = 0,
  onChangeAvatar,
  onEditSpawn,
  onOpenFriends,
  onLogout,
}) {
  const insets = useSafeAreaInsets();
  const levelInfo = getLevelInfo(totalXP);
  const spawnProvince = GEO_34_COLLECTIONS.find((g) => g.id === spawnProvinceId);
  const mapPercent = Math.round((unlockedProvincesCount / 34) * 100);

  const achievements = computeAchievements({
    unlockedProvincesCount,
    totalCardsCount,
    geoAlbums,
    cardCollections,
    spawnProvinceId,
  });

  return (
    <View style={[styles.root, { paddingTop: insets.top + 10 }]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.headerRow}>
          <Text style={styles.headerTitle}>Hồ sơ</Text>
          <ScalePressable
            style={styles.friendsChip}
            contentStyle={{ flexDirection: "row", alignItems: "center", gap: 6 }}
            onPress={onOpenFriends}
            scaleTo={0.94}
          >
            <Ionicons name="people" size={16} color={COLORS.espresso} />
            <Text style={styles.friendsChipText}>Bạn bè</Text>
          </ScalePressable>
        </View>

        <FadeSlideView delay={40} style={styles.heroCard}>
          <TouchableOpacity
            onPress={onChangeAvatar}
            activeOpacity={0.85}
            style={styles.avatarWrap}
          >
            {currentUser?.avatarUrl ? (
              <Image
                source={{ uri: currentUser.avatarUrl }}
                style={[styles.avatarImg, { borderColor: levelInfo.frameColor }]}
              />
            ) : (
              <View
                style={[
                  styles.avatarFallback,
                  { borderColor: levelInfo.frameColor },
                ]}
              >
                <Text style={styles.avatarLetter}>
                  {(currentUser?.name || "F").charAt(0).toUpperCase()}
                </Text>
              </View>
            )}
            <View style={styles.camEditBadge}>
              <Ionicons name="camera" size={14} color={COLORS.white} />
            </View>
          </TouchableOpacity>

          <Text style={styles.username}>{currentUser?.name}</Text>
          <Text style={styles.email}>
            {currentUser?.contactLabel || currentUser?.email}
          </Text>

          <View
            style={[
              styles.levelPill,
              { backgroundColor: levelInfo.frameColor },
            ]}
          >
            <Text style={styles.levelPillText}>
              Lv.{levelInfo.level} • {levelInfo.title}
            </Text>
          </View>

          <AnimatedProgressBar
            progress={levelInfo.progress}
            height={10}
            trackColor={COLORS.creamSoft}
            fillColor={COLORS.gold}
            style={{ width: "86%", marginBottom: 6 }}
          />

          <Text style={styles.perkText}>
            {levelInfo.isMaxLevel
              ? `${levelInfo.currentXp} XP`
              : `${levelInfo.currentXp} / ${levelInfo.nextMinXp} XP`}
          </Text>
        </FadeSlideView>

        <FadeSlideView delay={100} style={styles.statsCard}>
          <View style={styles.statCol}>
            <Text style={styles.statVal}>{totalXP}</Text>
            <Text style={styles.statLabel}>Tổng XP</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.statCol}>
            <Text style={styles.statVal}>{mapPercent}%</Text>
            <Text style={styles.statLabel}>
              Bản đồ ({unlockedProvincesCount}/34)
            </Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.statCol}>
            <Text style={styles.statVal}>{totalCardsCount}</Text>
            <Text style={styles.statLabel}>Thẻ đã bắt</Text>
          </View>
        </FadeSlideView>

        <FadeSlideView delay={150} style={styles.spawnCard}>
          <View style={styles.spawnInfo}>
            <View style={styles.spawnLabelRow}>
              <Ionicons
                name="location-outline"
                size={14}
                color={COLORS.inkOnDarkMuted}
              />
              <Text style={styles.spawnLabel}>Điểm Spawn</Text>
            </View>
            <Text style={styles.spawnName}>
              {spawnProvince ? spawnProvince.name : "Chưa chọn"}
            </Text>
          </View>
          <ScalePressable style={styles.changeBtn} onPress={onEditSpawn}>
            <Text style={styles.changeBtnText}>Đổi</Text>
          </ScalePressable>
        </FadeSlideView>

        <FadeSlideView delay={200} style={styles.miniMapCard}>
          <View style={styles.miniMapHeader}>
            <Text style={styles.sectionTitle}>Bản đồ</Text>
            <Text style={styles.mapPercentPill}>{mapPercent}%</Text>
          </View>
          <VietnamFogMap
            compact
            mode="explore"
            geoAlbums={geoAlbums}
            spawnProvinceId={spawnProvinceId}
            currentLocationProvinceId={currentLocationProvinceId}
          />
        </FadeSlideView>

        <View style={styles.achSection}>
          <Text style={styles.sectionTitle}>Thành tựu</Text>
          <View style={styles.achList}>
            {achievements.map((ach) => (
              <View
                key={ach.id}
                style={[
                  styles.achRow,
                  ach.unlocked ? styles.achUnlocked : styles.achLocked,
                ]}
              >
                <View style={styles.achIconBox}>
                  <Ionicons
                    name={ach.unlocked ? ach.iconName : "lock-closed-outline"}
                    size={20}
                    color={ach.unlocked ? ach.color : COLORS.inkOnDarkMuted}
                  />
                </View>
                <View style={styles.achBody}>
                  <Text
                    style={[
                      styles.achTitle,
                      !ach.unlocked && { color: COLORS.cream },
                    ]}
                  >
                    {ach.title}
                  </Text>
                  <Text
                    style={[
                      styles.achSub,
                      !ach.unlocked && { color: COLORS.inkOnDarkMuted },
                    ]}
                  >
                    {ach.subtitle}
                  </Text>
                </View>
                <Text
                  style={[
                    styles.achCount,
                    ach.unlocked && { color: COLORS.terracottaDark },
                  ]}
                >
                  {ach.progress}/{ach.target}
                </Text>
              </View>
            ))}
          </View>
        </View>

        <ScalePressable
          style={styles.logoutBtn}
          contentStyle={{ flexDirection: "row", alignItems: "center", gap: 8 }}
          onPress={onLogout}
        >
          <Ionicons name="log-out-outline" size={18} color={COLORS.errorRed} />
          <Text style={styles.logoutText}>Đăng xuất</Text>
        </ScalePressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.espresso,
    paddingHorizontal: 18,
  },
  scroll: {
    paddingBottom: 28,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  headerTitle: {
    color: COLORS.cream,
    fontSize: 24,
    fontFamily: FONT_FAMILY.displayExtraBold,
  },
  friendsChip: {
    backgroundColor: COLORS.cream,
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: 9999,
  },
  friendsChipText: {
    color: COLORS.espresso,
    fontFamily: FONT_FAMILY.bodyBold,
    fontSize: 13,
  },
  heroCard: {
    backgroundColor: COLORS.cream,
    borderRadius: 32,
    padding: 20,
    alignItems: "center",
    marginBottom: 14,
    borderWidth: 2,
    borderColor: COLORS.espressoStroke,
  },
  avatarWrap: {
    position: "relative",
    marginBottom: 10,
  },
  avatarImg: {
    width: 88,
    height: 88,
    borderRadius: 44,
    borderWidth: 4,
  },
  avatarFallback: {
    width: 88,
    height: 88,
    borderRadius: 44,
    borderWidth: 4,
    backgroundColor: COLORS.terracotta,
    justifyContent: "center",
    alignItems: "center",
  },
  avatarLetter: {
    color: COLORS.white,
    fontSize: 34,
    fontFamily: FONT_FAMILY.displayExtraBold,
  },
  camEditBadge: {
    position: "absolute",
    right: 0,
    bottom: 0,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.espresso,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: COLORS.cream,
  },
  username: {
    fontSize: 22,
    fontFamily: FONT_FAMILY.displayExtraBold,
    color: COLORS.espresso,
  },
  email: {
    fontSize: 12,
    fontFamily: FONT_FAMILY.bodySemiBold,
    color: COLORS.inkSecondary,
    marginTop: 2,
    marginBottom: 10,
  },
  levelPill: {
    paddingVertical: 5,
    paddingHorizontal: 14,
    borderRadius: 9999,
    marginBottom: 10,
  },
  levelPillText: {
    color: COLORS.white,
    fontFamily: FONT_FAMILY.bodyBold,
    fontSize: 12,
  },
  perkText: {
    fontSize: 11.5,
    color: COLORS.inkSecondary,
    fontFamily: FONT_FAMILY.bodyBold,
    textAlign: "center",
  },
  statsCard: {
    flexDirection: "row",
    backgroundColor: COLORS.espressoSurface,
    borderWidth: 1.5,
    borderColor: COLORS.espressoStroke,
    borderRadius: 24,
    paddingVertical: 15,
    marginBottom: 14,
  },
  statCol: {
    flex: 1,
    alignItems: "center",
  },
  statVal: {
    color: COLORS.cream,
    fontSize: 19,
    fontFamily: FONT_FAMILY.displayExtraBold,
  },
  statLabel: {
    color: COLORS.inkOnDarkMuted,
    fontSize: 11.5,
    fontFamily: FONT_FAMILY.bodySemiBold,
    marginTop: 3,
  },
  divider: {
    width: 1,
    backgroundColor: COLORS.espressoStroke,
  },
  spawnCard: {
    backgroundColor: COLORS.espressoSurface,
    borderWidth: 1.5,
    borderColor: COLORS.espressoStroke,
    borderRadius: 22,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  spawnInfo: {
    flex: 1,
  },
  spawnLabelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  spawnLabel: {
    color: COLORS.inkOnDarkMuted,
    fontSize: 12,
    fontFamily: FONT_FAMILY.bodySemiBold,
  },
  spawnName: {
    color: COLORS.cream,
    fontSize: 16,
    fontFamily: FONT_FAMILY.displayBold,
    marginTop: 2,
  },
  changeBtn: {
    backgroundColor: COLORS.cream,
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: 9999,
  },
  changeBtnText: {
    color: COLORS.espresso,
    fontSize: 13,
    fontFamily: FONT_FAMILY.bodyBold,
  },
  miniMapCard: {
    backgroundColor: COLORS.espressoSurface,
    borderWidth: 1.5,
    borderColor: COLORS.espressoStroke,
    borderRadius: 28,
    padding: 14,
    marginBottom: 16,
  },
  miniMapHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  sectionTitle: {
    color: COLORS.cream,
    fontSize: 17,
    fontFamily: FONT_FAMILY.displayBold,
  },
  mapPercentPill: {
    color: COLORS.espresso,
    backgroundColor: COLORS.gold,
    fontSize: 12,
    fontFamily: FONT_FAMILY.bodyBold,
    paddingVertical: 3,
    paddingHorizontal: 10,
    borderRadius: 9999,
  },
  achSection: {
    marginBottom: 18,
  },
  achList: {
    marginTop: 10,
    gap: 10,
  },
  achRow: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 20,
    padding: 12,
    gap: 12,
  },
  achUnlocked: {
    backgroundColor: COLORS.cream,
  },
  achLocked: {
    backgroundColor: COLORS.espressoSurface,
    borderWidth: 1,
    borderColor: COLORS.espressoStroke,
    opacity: 0.78,
  },
  achIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "rgba(0,0,0,0.08)",
    justifyContent: "center",
    alignItems: "center",
  },
  achBody: {
    flex: 1,
  },
  achTitle: {
    fontSize: 14,
    fontFamily: FONT_FAMILY.displayBold,
    color: COLORS.espresso,
  },
  achSub: {
    fontSize: 11.5,
    fontFamily: FONT_FAMILY.bodySemiBold,
    color: COLORS.inkSecondary,
    marginTop: 2,
  },
  achCount: {
    fontSize: 12,
    fontFamily: FONT_FAMILY.bodyBold,
    color: COLORS.inkOnDarkMuted,
  },
  logoutBtn: {
    backgroundColor: COLORS.errorBg,
    borderWidth: 1.5,
    borderColor: COLORS.errorBorder,
    borderRadius: 9999,
    height: 52,
    justifyContent: "center",
    alignItems: "center",
  },
  logoutText: {
    color: COLORS.errorRed,
    fontSize: 15,
    fontFamily: FONT_FAMILY.displayBold,
  },
});
