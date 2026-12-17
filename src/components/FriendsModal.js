import React, { useState } from "react";
import {
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { COLORS, FONT_FAMILY, TIER_META } from "../theme/tokens";
import { ScalePressable } from "./MotionPrimitives";

const DEMO_FRIENDS = [
  {
    id: "fen_minh",
    name: "Minh Rồng",
    spawn: "TP. Đà Nẵng",
    xp: 410,
    provinces: 6,
    lastCatch: "Cầu Rồng về đêm",
    tier: "geo_signature",
    time: "12 phút trước",
  },
  {
    id: "fen_linh",
    name: "Linh Cà Phê",
    spawn: "TP. Hồ Chí Minh",
    xp: 265,
    provinces: 4,
    lastCatch: "Xe bánh mì đầu ngõ",
    tier: "street",
    time: "1 giờ trước",
  },
  {
    id: "fen_tuan",
    name: "Tuấn Phố Cổ",
    spawn: "Hà Nội",
    xp: 530,
    provinces: 9,
    lastCatch: "Tô phở bò tái lăn",
    tier: "food_signature",
    time: "Hôm nay",
  },
];

export default function FriendsModal({
  visible,
  currentUser,
  totalXP = 0,
  unlockedProvincesCount = 0,
  friends = [],
  activityFeed = [],
  onAddFriend,
  onClose,
}) {
  const [tab, setTab] = useState("feed");
  const [friendCode, setFriendCode] = useState("");

  const inviteCode = `FEN-${(currentUser?.id || "0000").slice(0, 6).toUpperCase()}`;
  const mergedFriends = [...friends, ...DEMO_FRIENDS];

  const leaderboard = [
    {
      id: currentUser?.id || "me",
      name: `${currentUser?.name || "Bạn"} (Bạn)`,
      xp: totalXP,
      provinces: unlockedProvincesCount,
      isSelf: true,
    },
    ...mergedFriends,
  ].sort((a, b) => b.xp - a.xp);

  const handleAdd = () => {
    const clean = friendCode.trim();
    if (!clean) {
      Alert.alert("Nhập mã hoặc tên fen", "Ví dụ: huy_fengo hoặc FEN-1A2B3C");
      return;
    }
    onAddFriend(clean);
    setFriendCode("");
    Alert.alert("Đã thêm bạn", `Đã thêm "${clean}" vào danh sách bạn bè.`);
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <View>
              <Text style={styles.title}>Bạn bè</Text>
              <Text style={styles.sub}>Mã kết bạn: {inviteCode}</Text>
            </View>
            <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
              <Ionicons name="close" size={20} color={COLORS.espresso} />
            </TouchableOpacity>
          </View>

          <View style={styles.addRow}>
            <TextInput
              style={styles.input}
              placeholder="Nhập username hoặc mã FEN-..."
              placeholderTextColor={COLORS.inkMuted}
              value={friendCode}
              onChangeText={setFriendCode}
            />
            <ScalePressable style={styles.addBtn} onPress={handleAdd}>
              <Text style={styles.addBtnText}>Kết bạn</Text>
            </ScalePressable>
          </View>

          <View style={styles.tabRow}>
            <TouchableOpacity
              style={[styles.tabBtn, tab === "feed" && styles.tabBtnActive]}
              onPress={() => setTab("feed")}
            >
              <Text
                style={[styles.tabText, tab === "feed" && styles.tabTextActive]}
              >
                Vừa bắt được
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tabBtn, tab === "rank" && styles.tabBtnActive]}
              onPress={() => setTab("rank")}
            >
              <Text
                style={[styles.tabText, tab === "rank" && styles.tabTextActive]}
              >
                Bảng xếp hạng
              </Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.listArea}>
            {tab === "feed" ? (
              <>
                {activityFeed.map((item) => {
                  const tier = TIER_META[item.tier] || TIER_META.easy;
                  return (
                    <View key={item.id} style={styles.feedCard}>
                      <View style={styles.feedAvatar}>
                        <Text style={styles.feedAvatarTxt}>
                          {(currentUser?.name || "B").charAt(0).toUpperCase()}
                        </Text>
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.feedName}>
                          {currentUser?.name || "Bạn"} •{" "}
                          <Text style={styles.feedTime}>{item.time}</Text>
                        </Text>
                        <Text style={styles.feedCatch}>
                          Vừa bắt thẻ "{item.title}" (+{item.xp} XP)
                        </Text>
                      </View>
                      <View
                        style={[
                          styles.tierDot,
                          { backgroundColor: tier.color },
                        ]}
                      />
                    </View>
                  );
                })}

                {mergedFriends.map((fen) => {
                  const tier = TIER_META[fen.tier] || TIER_META.street;
                  return (
                    <View key={fen.id} style={styles.feedCard}>
                      <View style={[styles.feedAvatar, { backgroundColor: COLORS.espresso }]}>
                        <Text style={styles.feedAvatarTxt}>
                          {fen.name.charAt(0).toUpperCase()}
                        </Text>
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.feedName}>
                          {fen.name} •{" "}
                          <Text style={styles.feedTime}>{fen.time}</Text>
                        </Text>
                        <Text style={styles.feedCatch}>
                          Vừa bắt thẻ "{fen.lastCatch || "Khám phá góc phố"}"
                        </Text>
                      </View>
                      <View
                        style={[
                          styles.tierDot,
                          { backgroundColor: tier.color },
                        ]}
                      />
                    </View>
                  );
                })}
              </>
            ) : (
              leaderboard.map((entry, idx) => (
                <View
                  key={entry.id}
                  style={[
                    styles.rankRow,
                    entry.isSelf && styles.rankRowSelf,
                  ]}
                >
                  <Text style={styles.rankPos}>#{idx + 1}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.rankName}>{entry.name}</Text>
                    <Text style={styles.rankSub}>
                      {Math.round((entry.provinces / 34) * 100)}% bản đồ ({entry.provinces}/34 tỉnh)
                    </Text>
                  </View>
                  <Text style={styles.rankXp}>{entry.xp} XP</Text>
                </View>
              ))
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(20, 11, 7, 0.84)",
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: COLORS.cream,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    padding: 22,
    maxHeight: "82%",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  title: {
    fontSize: 21,
    fontFamily: FONT_FAMILY.displayExtraBold,
    color: COLORS.espresso,
  },
  sub: {
    fontSize: 12,
    fontFamily: FONT_FAMILY.bodyBold,
    color: COLORS.terracottaDark,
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
  addRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 14,
  },
  input: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderWidth: 2,
    borderColor: COLORS.espresso,
    borderRadius: 9999,
    height: 46,
    paddingHorizontal: 16,
    fontSize: 13.5,
    fontFamily: FONT_FAMILY.bodySemiBold,
    color: COLORS.espresso,
  },
  addBtn: {
    backgroundColor: COLORS.terracotta,
    borderRadius: 9999,
    paddingHorizontal: 18,
    height: 46,
    justifyContent: "center",
  },
  addBtnText: {
    color: COLORS.white,
    fontFamily: FONT_FAMILY.displayBold,
    fontSize: 14,
  },
  tabRow: {
    flexDirection: "row",
    backgroundColor: COLORS.creamSoft,
    borderRadius: 14,
    padding: 4,
    marginBottom: 12,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 8,
    alignItems: "center",
    borderRadius: 10,
  },
  tabBtnActive: {
    backgroundColor: COLORS.espresso,
  },
  tabText: {
    color: COLORS.inkSecondary,
    fontFamily: FONT_FAMILY.bodyBold,
    fontSize: 13,
  },
  tabTextActive: {
    color: COLORS.cream,
  },
  listArea: {
    maxHeight: 340,
  },
  feedCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 12,
    marginBottom: 10,
    gap: 10,
  },
  feedAvatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.terracotta,
    justifyContent: "center",
    alignItems: "center",
  },
  feedAvatarTxt: {
    color: COLORS.white,
    fontFamily: FONT_FAMILY.displayBold,
    fontSize: 16,
  },
  feedName: {
    fontSize: 13.5,
    fontFamily: FONT_FAMILY.bodyBold,
    color: COLORS.espresso,
  },
  feedTime: {
    fontSize: 11.5,
    fontFamily: FONT_FAMILY.bodySemiBold,
    color: COLORS.inkMuted,
  },
  feedCatch: {
    fontSize: 13,
    fontFamily: FONT_FAMILY.bodySemiBold,
    color: COLORS.inkSecondary,
    marginTop: 2,
  },
  tierDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  rankRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 13,
    marginBottom: 8,
    gap: 12,
  },
  rankRowSelf: {
    borderWidth: 2,
    borderColor: COLORS.terracotta,
  },
  rankPos: {
    fontSize: 16,
    fontFamily: FONT_FAMILY.displayExtraBold,
    color: COLORS.terracotta,
    width: 28,
  },
  rankName: {
    fontSize: 14.5,
    fontFamily: FONT_FAMILY.bodyBold,
    color: COLORS.espresso,
  },
  rankSub: {
    fontSize: 12,
    fontFamily: FONT_FAMILY.bodySemiBold,
    color: COLORS.inkSecondary,
    marginTop: 2,
  },
  rankXp: {
    fontSize: 14,
    fontFamily: FONT_FAMILY.displayBold,
    color: COLORS.espresso,
  },
});
