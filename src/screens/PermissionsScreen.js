import React, { useState } from "react";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  BobbingView,
  FadeSlideView,
  ScalePressable,
} from "../components/MotionPrimitives";
import { COLORS, FONT_FAMILY } from "../theme/tokens";

const CAT_CAMERA_IMG = require("../../assets/figma/cat-camera.png");
const SHIBA_PIN_IMG = require("../../assets/figma/shiba-pin.png");

export default function PermissionsScreen({
  onRequestAllPermissions,
  onSkip,
}) {
  const insets = useSafeAreaInsets();
  const [busy, setBusy] = useState(false);

  const handleAllow = async () => {
    if (busy) return;
    setBusy(true);
    try {
      await onRequestAllPermissions();
    } finally {
      setBusy(false);
    }
  };

  return (
    <View
      style={[
        styles.container,
        {
          paddingTop: insets.top + 16,
          paddingBottom: Math.max(insets.bottom, 22),
        },
      ]}
    >
      <View style={styles.mainContent}>
        <FadeSlideView delay={40} style={styles.progressSection}>
          <Text style={styles.stepText}>3/3</Text>
          <View style={styles.progressRow}>
            <View style={styles.stepBarActive} />
            <View style={styles.stepBarActive} />
            <View style={styles.stepBarActive} />
          </View>
        </FadeSlideView>

        <View style={styles.cardsArea}>
          <FadeSlideView delay={110}>
            <View style={styles.permCard}>
              <BobbingView range={3}>
                <Image
                  source={CAT_CAMERA_IMG}
                  style={styles.cardIllustration}
                  resizeMode="contain"
                />
              </BobbingView>
              <View style={styles.cardBody}>
                <Text style={styles.cardTitle}>Máy ảnh</Text>
                <Text style={styles.cardDesc}>
                  Để bắt thẻ ngay tại{"\n"}hiện trường
                </Text>
              </View>
            </View>
          </FadeSlideView>

          <FadeSlideView delay={190}>
            <View style={styles.permCard}>
              <BobbingView range={3} duration={2700}>
                <Image
                  source={SHIBA_PIN_IMG}
                  style={styles.cardIllustration}
                  resizeMode="contain"
                />
              </BobbingView>
              <View style={styles.cardBody}>
                <Text style={styles.cardTitle}>Vị trí</Text>
                <Text style={styles.cardDesc}>
                  Để xác nhận bạn đang{"\n"}ở đúng nơi và mở sáng{"\n"}bản đồ
                </Text>
              </View>
            </View>
          </FadeSlideView>
        </View>
      </View>

      <FadeSlideView delay={250} style={styles.footerArea}>
        <ScalePressable
          style={[styles.allowBtn, busy && { opacity: 0.75 }]}
          onPress={handleAllow}
          disabled={busy}
          haptic="medium"
        >
          <Text style={styles.allowBtnText}>
            {busy ? "Đang xin quyền..." : "Cho phép"}
          </Text>
        </ScalePressable>

        <Text style={styles.noteText}>
          Bạn có thể thay đổi trong Cài đặt bất cứ lúc nào.
        </Text>

        {onSkip && (
          <TouchableOpacity onPress={onSkip} style={styles.skipBtn}>
            <Text style={styles.skipText}>Để sau</Text>
          </TouchableOpacity>
        )}
      </FadeSlideView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.cream,
    paddingHorizontal: 24,
    justifyContent: "space-between",
  },
  mainContent: {
    flex: 1,
    justifyContent: "center",
    gap: 24,
  },
  progressSection: {
    alignItems: "center",
    gap: 8,
  },
  stepText: {
    color: COLORS.espresso,
    fontSize: 18,
    lineHeight: 24,
    fontFamily: FONT_FAMILY.displayBold,
  },
  progressRow: {
    flexDirection: "row",
    gap: 8,
    width: 176,
  },
  stepBarActive: {
    flex: 1,
    height: 10,
    borderRadius: 9999,
    backgroundColor: COLORS.terracotta,
  },
  cardsArea: {
    gap: 24,
  },
  permCard: {
    backgroundColor: COLORS.white,
    borderWidth: 2,
    borderColor: COLORS.espresso,
    borderRadius: 32,
    padding: 26,
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  cardIllustration: {
    width: 96,
    height: 96,
  },
  cardBody: {
    flex: 1,
    gap: 4,
  },
  cardTitle: {
    fontSize: 22,
    lineHeight: 28,
    fontFamily: FONT_FAMILY.displayBold,
    color: COLORS.espresso,
  },
  cardDesc: {
    fontSize: 15,
    lineHeight: 22,
    fontFamily: FONT_FAMILY.bodySemiBold,
    color: COLORS.espresso,
  },
  footerArea: {
    alignItems: "center",
    gap: 12,
  },
  allowBtn: {
    width: "100%",
    backgroundColor: COLORS.terracotta,
    height: 56,
    borderRadius: 9999,
    justifyContent: "center",
    alignItems: "center",
  },
  allowBtnText: {
    color: COLORS.white,
    fontSize: 16,
    lineHeight: 24,
    fontFamily: FONT_FAMILY.displayBold,
  },
  noteText: {
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.espresso,
    fontFamily: FONT_FAMILY.bodySemiBold,
    textAlign: "center",
  },
  skipBtn: {
    paddingVertical: 2,
  },
  skipText: {
    fontSize: 13,
    color: COLORS.inkSecondary,
    fontFamily: FONT_FAMILY.bodyBold,
    textDecorationLine: "underline",
  },
});
