import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Animated,
  Easing,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import ViewShot from "react-native-view-shot";
import * as Sharing from "expo-sharing";
import * as MediaLibrary from "expo-media-library";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { getLevelInfo } from "../data/levels";
import {
  AnimatedProgressBar,
  FadeSlideView,
  FloatingSparkle,
  ScalePressable,
} from "../components/MotionPrimitives";
import { COLORS, FONT_FAMILY, TIER_META } from "../theme/tokens";

export default function CardRevealScreen({
  revealedCard,
  totalXP = 0,
  mediaPerm,
  requestMediaPerm,
  onOpenCollection,
  onDone,
}) {
  const insets = useSafeAreaInsets();
  const cardShotRef = useRef(null);
  const [sharing, setSharing] = useState(false);

  // Card dramatic entrance animation
  const cardScale = useRef(new Animated.Value(0.72)).current;
  const cardY = useRef(new Animated.Value(36)).current;
  const cardOpacity = useRef(new Animated.Value(0)).current;
  const xpPop = useRef(new Animated.Value(0.6)).current;

  useEffect(() => {
    if (!revealedCard) return;
    cardScale.setValue(0.72);
    cardY.setValue(36);
    cardOpacity.setValue(0);
    xpPop.setValue(0.6);

    Animated.parallel([
      Animated.timing(cardOpacity, {
        toValue: 1,
        duration: 260,
        useNativeDriver: true,
      }),
      Animated.spring(cardScale, {
        toValue: 1,
        tension: 120,
        friction: 7,
        useNativeDriver: true,
      }),
      Animated.timing(cardY, {
        toValue: 0,
        duration: 380,
        easing: Easing.out(Easing.back(1.2)),
        useNativeDriver: true,
      }),
      Animated.sequence([
        Animated.delay(200),
        Animated.spring(xpPop, {
          toValue: 1,
          tension: 160,
          friction: 6,
          useNativeDriver: true,
        }),
      ]),
    ]).start();
  }, [cardOpacity, cardScale, cardY, revealedCard, xpPop]);

  if (!revealedCard) return null;

  const tierMeta = TIER_META[revealedCard.tier] || TIER_META.street;
  const levelInfo = getLevelInfo(totalXP);

  const handleShareStory = async () => {
    if (sharing || !cardShotRef.current) return;
    setSharing(true);
    try {
      const capturedUri = await cardShotRef.current.capture();

      try {
        let perm = mediaPerm;
        if (!perm?.granted) {
          perm = await requestMediaPerm();
        }
        if (perm?.granted) {
          await MediaLibrary.saveToLibraryAsync(capturedUri);
        }
      } catch {
        // Optional before opening share sheet
      }

      const canShare = await Sharing.isAvailableAsync();
      if (canShare) {
        await Sharing.shareAsync(capturedUri, {
          dialogTitle: `Chia sẻ thẻ ${revealedCard.title} lên Story`,
          mimeType: "image/png",
        });
      } else {
        Alert.alert(
          "Đã lưu ảnh",
          "Khung thẻ FenGo đã được lưu vào thư viện ảnh trên máy."
        );
      }
    } catch (err) {
      Alert.alert(
        "Chưa thể xuất Story",
        err?.message || "Thử lại sau vài giây nhé!"
      );
    } finally {
      setSharing(false);
    }
  };

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={[
        styles.scroll,
        {
          paddingTop: insets.top + 20,
          paddingBottom: Math.max(insets.bottom, 22),
        },
      ]}
    >
      <View style={styles.centerBlock}>
        {/* Card Wrapper with 2 Gold Sparkles outside (exact Figma 1:275) */}
        <Animated.View
          style={[
            styles.cardWrap,
            {
              opacity: cardOpacity,
              transform: [{ scale: cardScale }, { translateY: cardY }],
            },
          ]}
        >
          <FloatingSparkle
            size={28}
            color={COLORS.gold}
            delay={0}
            style={{ position: "absolute", right: -22, top: -10, zIndex: 10 }}
          />
          <FloatingSparkle
            size={24}
            color={COLORS.gold}
            delay={650}
            style={{ position: "absolute", left: -24, bottom: 38, zIndex: 10 }}
          />

          <ViewShot
            ref={cardShotRef}
            options={{ format: "png", quality: 0.95 }}
            style={styles.shotWrapper}
          >
            <View
              style={[
                styles.cardFrame,
                { borderColor: tierMeta.frameColor },
              ]}
            >
              <Image
                source={{ uri: revealedCard.photoUri }}
                style={styles.cardPhoto}
              />

              <Text style={styles.cardTitle}>{revealedCard.title}</Text>

              <View
                style={[
                  styles.tierPill,
                  { backgroundColor: tierMeta.color },
                ]}
              >
                <Text
                  style={[
                    styles.tierPillText,
                    { color: tierMeta.textColor || COLORS.white },
                  ]}
                >
                  {tierMeta.label}
                </Text>
              </View>

              {revealedCard.provinceName && (
                <View style={styles.geoTagRow}>
                  <Ionicons
                    name="location-sharp"
                    size={14}
                    color={COLORS.terracottaDark}
                  />
                  <Text style={styles.geoTag}>
                    {revealedCard.isFirstProvinceUnlock ? "Mở sáng " : ""}
                    {revealedCard.provinceName}
                  </Text>
                </View>
              )}
            </View>
          </ViewShot>
        </Animated.View>

        {/* XP Gain & Animated Gold Progress Bar */}
        <View style={styles.xpSection}>
          <Animated.Text
            style={[styles.xpText, { transform: [{ scale: xpPop }] }]}
          >
            +{revealedCard.earnedXP} XP
          </Animated.Text>

          <AnimatedProgressBar
            progress={levelInfo.progress}
            height={14}
            trackColor={COLORS.espressoSurface}
            fillColor={COLORS.gold}
          />

          <Text style={styles.levelCaption}>
            Lv.{levelInfo.level} • {levelInfo.title} ({levelInfo.currentXp}
            {!levelInfo.isMaxLevel ? `/${levelInfo.nextMinXp}` : ""} XP)
          </Text>
        </View>
      </View>

      {/* Bottom Action Buttons (Figma 1:291) */}
      <FadeSlideView delay={220} style={styles.actionsArea}>
        <ScalePressable
          style={[styles.storyBtn, sharing && { opacity: 0.78 }]}
          onPress={handleShareStory}
          disabled={sharing}
          haptic="medium"
        >
          {sharing ? (
            <ActivityIndicator color={COLORS.white} />
          ) : (
            <Text style={styles.storyBtnText}>Đăng lên Story</Text>
          )}
        </ScalePressable>

        <ScalePressable
          style={styles.collectionBtn}
          onPress={onOpenCollection}
        >
          <Text style={styles.collectionBtnText}>Xem bộ sưu tập</Text>
        </ScalePressable>

        <TouchableOpacity onPress={onDone} style={styles.continueWrap}>
          <Text style={styles.continueText}>Tiếp tục đi săn</Text>
        </TouchableOpacity>
      </FadeSlideView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.espresso,
  },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: 24,
    justifyContent: "space-between",
  },
  centerBlock: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 24,
    paddingVertical: 12,
  },
  cardWrap: {
    width: 300,
    position: "relative",
  },
  shotWrapper: {
    width: 300,
    backgroundColor: COLORS.espresso,
    borderRadius: 32,
  },
  cardFrame: {
    width: "100%",
    backgroundColor: COLORS.cream,
    borderRadius: 32,
    borderWidth: 4,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 28,
    alignItems: "center",
    gap: 12,
  },
  cardPhoto: {
    width: 260,
    height: 260,
    borderRadius: 28,
  },
  cardTitle: {
    fontSize: 26,
    lineHeight: 32,
    fontFamily: FONT_FAMILY.displayExtraBold,
    color: COLORS.espresso,
    textAlign: "center",
    letterSpacing: -0.25,
  },
  tierPill: {
    paddingVertical: 4,
    paddingHorizontal: 16,
    borderRadius: 9999,
  },
  tierPillText: {
    fontSize: 14,
    lineHeight: 18,
    fontFamily: FONT_FAMILY.bodyBold,
  },
  geoTagRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  geoTag: {
    fontSize: 12.5,
    fontFamily: FONT_FAMILY.bodyBold,
    color: COLORS.terracottaDark,
  },
  xpSection: {
    width: 300,
    alignItems: "center",
    gap: 8,
  },
  xpText: {
    fontSize: 22,
    lineHeight: 28,
    fontFamily: FONT_FAMILY.displayBold,
    color: COLORS.gold,
  },
  levelCaption: {
    color: COLORS.inkOnDarkMuted,
    fontSize: 12,
    fontFamily: FONT_FAMILY.bodyBold,
  },
  actionsArea: {
    width: "100%",
    gap: 12,
    alignItems: "center",
  },
  storyBtn: {
    width: "100%",
    backgroundColor: COLORS.terracotta,
    height: 56,
    borderRadius: 9999,
    justifyContent: "center",
    alignItems: "center",
  },
  storyBtnText: {
    color: COLORS.white,
    fontSize: 16,
    lineHeight: 24,
    fontFamily: FONT_FAMILY.displayBold,
  },
  collectionBtn: {
    width: "100%",
    backgroundColor: COLORS.cream,
    height: 56,
    borderRadius: 9999,
    justifyContent: "center",
    alignItems: "center",
  },
  collectionBtnText: {
    color: COLORS.espresso,
    fontSize: 16,
    lineHeight: 24,
    fontFamily: FONT_FAMILY.displayBold,
  },
  continueWrap: {
    paddingVertical: 4,
  },
  continueText: {
    color: COLORS.inkOnDarkMuted,
    fontSize: 13,
    fontFamily: FONT_FAMILY.bodyBold,
    textDecorationLine: "underline",
  },
});
