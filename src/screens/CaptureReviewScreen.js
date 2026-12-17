import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CatGrumpySticker } from "../components/FenGoStickers";
import {
  FadeSlideView,
  ScalePressable,
  ShakeView,
} from "../components/MotionPrimitives";
import { COLORS, FONT_FAMILY } from "../theme/tokens";

const SUGGESTION_CHIPS = [
  {
    label: "xe kẹo kéo",
    iconLib: "ion",
    iconName: "storefront-outline",
    bg: COLORS.cream,
    border: COLORS.terracotta,
    textColor: COLORS.espresso,
  },
  {
    label: "ghế nhựa",
    iconLib: "mci",
    iconName: "sofa-single-outline",
    bg: COLORS.easyBg,
    border: COLORS.easyGreen,
    textColor: COLORS.easyText,
  },
  {
    label: "bánh mì",
    iconLib: "mci",
    iconName: "baguette",
    bg: COLORS.streetBg,
    border: COLORS.streetTeal,
    textColor: COLORS.espresso,
  },
];

export default function CaptureReviewScreen({
  photoUri,
  loading = false,
  errorMessage = "",
  onClearError,
  onVerify,
  onRetake,
}) {
  const insets = useSafeAreaInsets();
  const [caption, setCaption] = useState("");
  const [shakeCount, setShakeCount] = useState(0);

  useEffect(() => {
    if (errorMessage) {
      setShakeCount((c) => c + 1);
    }
  }, [errorMessage]);

  const handleSubmit = () => {
    if (loading) return;
    onVerify(caption);
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          {
            paddingTop: insets.top + 4,
            paddingBottom: Math.max(insets.bottom, 18),
          },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        <View>
          {/* Top-left Back Button */}
          <TouchableOpacity
            style={styles.backBtn}
            onPress={onRetake}
            disabled={loading}
          >
            <Ionicons name="chevron-back" size={24} color={COLORS.cream} />
          </TouchableOpacity>

          {/* Square Photo Preview + Privacy Pill */}
          <FadeSlideView delay={40} distance={10} style={styles.photoCard}>
            <Image source={{ uri: photoUri }} style={styles.previewImg} />
            <View style={styles.privacyPill}>
              <MaterialCommunityIcons
                name="shield-check-outline"
                size={15}
                color={COLORS.espresso}
              />
              <Text style={styles.privacyText}>
                Biển số xe sẽ được làm mờ tự động
              </Text>
            </View>
          </FadeSlideView>

          {/* Cream Prompt Card + Overlapping "Bắt thẻ" Button (exact Figma 1:184) */}
          <FadeSlideView delay={110} distance={18} style={styles.sheetStack}>
            <ShakeView shakeKey={shakeCount} style={styles.promptCard}>
              <Text style={styles.promptTitle}>Bạn vừa bắt được gì?</Text>

              <View style={styles.inputRow}>
                <Ionicons
                  name="pricetag-outline"
                  size={18}
                  color={COLORS.espresso}
                />
                <TextInput
                  style={styles.input}
                  placeholder="Ví dụ: xe kẹo kéo"
                  placeholderTextColor={COLORS.inkMuted}
                  value={caption}
                  onChangeText={(t) => {
                    setCaption(t);
                    if (errorMessage && onClearError) onClearError();
                  }}
                  editable={!loading}
                  returnKeyType="done"
                  onSubmitEditing={handleSubmit}
                />
                {caption.length > 0 && !loading && (
                  <TouchableOpacity
                    onPress={() => {
                      setCaption("");
                      if (errorMessage && onClearError) onClearError();
                    }}
                  >
                    <Ionicons
                      name="close-circle"
                      size={18}
                      color={COLORS.inkMuted}
                    />
                  </TouchableOpacity>
                )}
              </View>

              {errorMessage ? (
                <View style={styles.errorBanner}>
                  <CatGrumpySticker size={34} />
                  <Text style={styles.errorBannerText}>{errorMessage}</Text>
                </View>
              ) : (
                <View style={styles.chipsRow}>
                  {SUGGESTION_CHIPS.map((chip) => (
                    <ScalePressable
                      key={chip.label}
                      style={[
                        styles.chip,
                        {
                          backgroundColor: chip.bg,
                          borderColor: chip.border,
                        },
                      ]}
                      contentStyle={styles.chipContent}
                      onPress={() => setCaption(chip.label)}
                      disabled={loading}
                      scaleTo={0.94}
                    >
                      {chip.iconLib === "ion" ? (
                        <Ionicons
                          name={chip.iconName}
                          size={14}
                          color={chip.border}
                        />
                      ) : (
                        <MaterialCommunityIcons
                          name={chip.iconName}
                          size={15}
                          color={chip.border}
                        />
                      )}
                      <Text
                        style={[styles.chipLabel, { color: chip.textColor }]}
                      >
                        {chip.label}
                      </Text>
                    </ScalePressable>
                  ))}
                </View>
              )}
            </ShakeView>

            {/* Overlapping Primary CTA */}
            <ScalePressable
              style={[styles.catchBtn, loading && { opacity: 0.8 }]}
              onPress={handleSubmit}
              disabled={loading}
              haptic="medium"
            >
              {loading ? (
                <View style={styles.loadingRow}>
                  <ActivityIndicator color={COLORS.white} />
                  <Text style={styles.catchBtnText}>Đang kiểm tra...</Text>
                </View>
              ) : (
                <Text style={styles.catchBtnText}>Bắt thẻ</Text>
              )}
            </ScalePressable>
          </FadeSlideView>
        </View>

        {/* Footer "Chụp lại" */}
        <TouchableOpacity
          style={styles.retakeBtn}
          onPress={onRetake}
          disabled={loading}
        >
          <Text style={styles.retakeText}>Chụp lại</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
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
  backBtn: {
    width: 40,
    height: 40,
    justifyContent: "center",
    marginBottom: 4,
    marginLeft: -8,
  },
  photoCard: {
    width: "100%",
    aspectRatio: 1,
    borderRadius: 28,
    overflow: "hidden",
    backgroundColor: COLORS.espressoSurface,
    position: "relative",
    marginBottom: 16,
  },
  previewImg: {
    width: "100%",
    height: "100%",
  },
  privacyPill: {
    position: "absolute",
    left: 12,
    bottom: 12,
    backgroundColor: COLORS.cream,
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 9999,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  privacyText: {
    color: COLORS.espresso,
    fontSize: 13,
    lineHeight: 18,
    fontFamily: FONT_FAMILY.bodySemiBold,
  },
  sheetStack: {
    width: "100%",
  },
  promptCard: {
    backgroundColor: COLORS.cream,
    borderRadius: 32,
    padding: 24,
    paddingBottom: 42,
    gap: 12,
  },
  promptTitle: {
    fontSize: 22,
    lineHeight: 28,
    fontFamily: FONT_FAMILY.displayBold,
    color: COLORS.espresso,
  },
  inputRow: {
    backgroundColor: COLORS.white,
    borderWidth: 2,
    borderColor: COLORS.espresso,
    borderRadius: 9999,
    height: 50,
    paddingHorizontal: 18,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  input: {
    flex: 1,
    fontSize: 15,
    fontFamily: FONT_FAMILY.bodySemiBold,
    color: COLORS.espresso,
  },
  chipsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    borderWidth: 1,
    borderRadius: 9999,
    paddingVertical: 5,
    paddingHorizontal: 13,
  },
  chipContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  chipLabel: {
    fontSize: 14,
    lineHeight: 18,
    fontFamily: FONT_FAMILY.bodyBold,
  },
  errorBanner: {
    backgroundColor: COLORS.errorBg,
    borderWidth: 1.5,
    borderColor: COLORS.errorBorder,
    borderRadius: 18,
    paddingVertical: 10,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  errorBannerText: {
    flex: 1,
    color: COLORS.espresso,
    fontSize: 13,
    lineHeight: 18,
    fontFamily: FONT_FAMILY.bodySemiBold,
  },
  catchBtn: {
    marginTop: -24,
    width: "100%",
    backgroundColor: COLORS.terracotta,
    height: 56,
    borderRadius: 9999,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  catchBtnText: {
    color: COLORS.white,
    fontSize: 16,
    lineHeight: 24,
    fontFamily: FONT_FAMILY.displayBold,
  },
  retakeBtn: {
    alignSelf: "center",
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  retakeText: {
    color: COLORS.white,
    fontSize: 16,
    lineHeight: 24,
    fontFamily: FONT_FAMILY.displayBold,
  },
});
