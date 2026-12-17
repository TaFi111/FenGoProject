import React from "react";
import { Alert, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { AntDesign, Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FenGoWordmark } from "../components/FenGoStickers";
import {
  FadeSlideView,
  FloatingSparkle,
  ScalePressable,
} from "../components/MotionPrimitives";
import { COLORS, FONT_FAMILY } from "../theme/tokens";

export default function WelcomeAuthScreen({ onEmailLogin, onEmailRegister }) {
  const insets = useSafeAreaInsets();

  const handleSocialPlaceholder = (provider) => {
    Alert.alert(
      `Đăng nhập với ${provider}`,
      `Tính năng đăng nhập bằng ${provider} đang được hoàn thiện. Bạn vui lòng chọn Email hoặc Số điện thoại nhé.`
    );
  };

  return (
    <View
      style={[
        styles.container,
        {
          paddingTop: insets.top + 20,
          paddingBottom: Math.max(insets.bottom, 22),
        },
      ]}
    >
      {/* Center Hero Brand + Tagline + Floating Sparkles */}
      <View style={styles.heroArea}>
        <View style={styles.heroInner}>
          <FloatingSparkle
            size={28}
            color={COLORS.cream}
            delay={0}
            style={{ position: "absolute", left: 102, top: 24 }}
          />
          <FloatingSparkle
            size={24}
            color={COLORS.cream}
            delay={700}
            style={{ position: "absolute", left: 176, bottom: 38 }}
          />

          <FadeSlideView delay={60} distance={14} style={styles.brandCenter}>
            <FenGoWordmark size={44} outlined />
            <Text style={styles.tagline}>
              Đi cùng fen, mở từng góc phố, săn{"\n"}trọn bản đồ.
            </Text>
          </FadeSlideView>
        </View>
      </View>

      {/* Bottom Auth Actions */}
      <View style={styles.ctaArea}>
        <FadeSlideView delay={120}>
          <ScalePressable
            style={styles.creamBtn}
            contentStyle={styles.btnContentRow}
            onPress={() => handleSocialPlaceholder("Google")}
          >
            <AntDesign name="google" size={20} color="#DB4437" />
            <Text style={styles.creamBtnText}>Tiếp tục với Google</Text>
          </ScalePressable>
        </FadeSlideView>

        <FadeSlideView delay={180}>
          <ScalePressable
            style={styles.creamBtn}
            contentStyle={styles.btnContentRow}
            onPress={() => handleSocialPlaceholder("Apple")}
          >
            <Ionicons name="logo-apple" size={20} color="#000000" />
            <Text style={styles.creamBtnText}>Tiếp tục với Apple</Text>
          </ScalePressable>
        </FadeSlideView>

        <FadeSlideView delay={240}>
          <ScalePressable
            style={styles.outlineBtn}
            contentStyle={styles.btnContentRow}
            onPress={onEmailLogin}
          >
            <Text style={styles.outlineBtnText}>Đăng nhập bằng Email / SĐT</Text>
          </ScalePressable>
        </FadeSlideView>

        <FadeSlideView delay={300}>
          <TouchableOpacity
            style={styles.footerLinkWrap}
            onPress={onEmailRegister}
            activeOpacity={0.75}
          >
            <Text style={styles.footerText}>
              Chưa có tài khoản?{" "}
              <Text style={styles.footerLink}>Đăng ký</Text>
            </Text>
          </TouchableOpacity>
        </FadeSlideView>
      </View>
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
  heroArea: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  heroInner: {
    width: 320,
    height: 288,
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
  },
  brandCenter: {
    alignItems: "center",
    gap: 8,
  },
  tagline: {
    color: COLORS.cream,
    fontSize: 15,
    lineHeight: 22,
    fontFamily: FONT_FAMILY.bodySemiBold,
    textAlign: "center",
  },
  ctaArea: {
    gap: 12,
  },
  creamBtn: {
    backgroundColor: COLORS.cream,
    height: 56,
    borderRadius: 9999,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
  },
  btnContentRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  creamBtnText: {
    color: COLORS.espresso,
    fontSize: 16,
    lineHeight: 24,
    fontFamily: FONT_FAMILY.displayBold,
  },
  outlineBtn: {
    backgroundColor: COLORS.espresso,
    height: 56,
    borderRadius: 9999,
    borderWidth: 2,
    borderColor: COLORS.cream,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
  },
  outlineBtnText: {
    color: COLORS.cream,
    fontSize: 16,
    lineHeight: 24,
    fontFamily: FONT_FAMILY.displayBold,
  },
  footerLinkWrap: {
    alignItems: "center",
    paddingTop: 9,
    paddingBottom: 6,
  },
  footerText: {
    color: COLORS.cream,
    fontSize: 15,
    lineHeight: 22,
    fontFamily: FONT_FAMILY.bodySemiBold,
  },
  footerLink: {
    textDecorationLine: "underline",
    fontFamily: FONT_FAMILY.bodyBold,
  },
});
