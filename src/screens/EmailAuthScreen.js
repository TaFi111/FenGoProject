import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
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
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  BobbingView,
  FadeSlideView,
  ScalePressable,
  ShakeView,
} from "../components/MotionPrimitives";
import { COLORS, FONT_FAMILY } from "../theme/tokens";

const CAT_WAVING_IMG = require("../../assets/figma/cat-waving.png");

export default function EmailAuthScreen({
  mode = "login", // "login" | "register"
  onChangeMode,
  onBack,
  onSubmitAuth,
  onForgotPassword,
  loading = false,
}) {
  const insets = useSafeAreaInsets();
  const [authMethod, setAuthMethod] = useState("email"); // "email" | "phone"
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [inlineError, setInlineError] = useState("");
  const [shakeCount, setShakeCount] = useState(0);

  const isRegister = mode === "register";
  const isPhone = authMethod === "phone";

  const triggerError = (msg) => {
    setInlineError(msg);
    setShakeCount((c) => c + 1);
  };

  const handleSubmit = async () => {
    if (loading) return;
    setInlineError("");

    const cleanEmail = email.trim();
    const cleanPhone = phone.trim();
    const cleanName = displayName.trim();

    if (isRegister && !cleanName) {
      triggerError("Vui lòng nhập tên hiển thị để đăng ký");
      return;
    }
    if (isPhone && !cleanPhone) {
      triggerError("Vui lòng nhập số điện thoại");
      return;
    }
    if (!isPhone && !cleanEmail) {
      triggerError("Vui lòng nhập địa chỉ email");
      return;
    }
    if (!password) {
      triggerError(
        isRegister
          ? "Vui lòng nhập mật khẩu (tối thiểu 6 ký tự, có chữ và số)"
          : isPhone
          ? "Số điện thoại hoặc mật khẩu chưa đúng, thử lại nhé"
          : "Email hoặc mật khẩu chưa đúng, thử lại nhé"
      );
      return;
    }

    try {
      await onSubmitAuth({
        mode,
        authMethod,
        email: cleanEmail,
        phone: cleanPhone,
        password,
        displayName: cleanName,
      });
      setPassword("");
    } catch (err) {
      const msg =
        err?.message ||
        (isPhone
          ? "Số điện thoại hoặc mật khẩu chưa đúng, thử lại nhé"
          : "Email hoặc mật khẩu chưa đúng, thử lại nhé");
      if (msg.toLowerCase().includes("sai email hoặc mật khẩu")) {
        triggerError("Email hoặc mật khẩu chưa đúng, thử lại nhé");
      } else {
        triggerError(msg);
      }
    }
  };

  const handleForgot = async () => {
    const cleanEmail = email.trim();
    if (!cleanEmail) {
      Alert.alert(
        "Quên mật khẩu?",
        "Hãy nhập địa chỉ email vào ô Email phía trên rồi bấm lại \"Quên mật khẩu?\" để nhận link đặt lại mật khẩu."
      );
      return;
    }
    try {
      await onForgotPassword(cleanEmail);
      Alert.alert(
        "Đã gửi email khôi phục",
        `Kiểm tra hộp thư ${cleanEmail} để đặt lại mật khẩu.`
      );
    } catch (err) {
      Alert.alert(
        "Không thể gửi email",
        err?.message || "Vui lòng thử lại sau."
      );
    }
  };

  const hasError = Boolean(inlineError);

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          {
            paddingTop: insets.top + 12,
            paddingBottom: Math.max(insets.bottom, 22),
          },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.topArea}>
          {isRegister ? (
            <>
              <View style={styles.progressRow13}>
                <TouchableOpacity onPress={onBack} style={styles.backIconSmall}>
                  <Ionicons name="chevron-back" size={22} color={COLORS.espresso} />
                </TouchableOpacity>
                <Text style={styles.stepLabel13}>1/3</Text>
                <View style={styles.barsWrap13}>
                  <View style={styles.barFilled} />
                  <View style={styles.barOutline} />
                  <View style={styles.barOutline} />
                </View>
              </View>

              <FadeSlideView delay={50} style={styles.regHeaderRow}>
                <Text style={styles.heading}>Tạo tài khoản mới</Text>
                <BobbingView range={3}>
                  <Image
                    source={CAT_WAVING_IMG}
                    style={styles.regCatImg}
                    resizeMode="contain"
                  />
                </BobbingView>
              </FadeSlideView>
            </>
          ) : (
            <>
              <TouchableOpacity
                style={styles.backRow}
                onPress={onBack}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Ionicons name="chevron-back" size={24} color={COLORS.espresso} />
              </TouchableOpacity>

              <FadeSlideView delay={50} style={styles.loginHeaderRow}>
                <BobbingView range={3}>
                  <Image
                    source={CAT_WAVING_IMG}
                    style={styles.loginCatImg}
                    resizeMode="contain"
                  />
                </BobbingView>
                <Text style={styles.heading}>Chào mừng trở lại!</Text>
              </FadeSlideView>
            </>
          )}

          {/* Method Switcher: Email | Số điện thoại */}
          <View style={styles.methodSwitcher}>
            <TouchableOpacity
              style={[
                styles.methodBtn,
                authMethod === "email" && styles.methodBtnActive,
              ]}
              onPress={() => {
                setAuthMethod("email");
                setInlineError("");
              }}
              disabled={loading}
            >
              <Ionicons
                name="mail-outline"
                size={16}
                color={authMethod === "email" ? COLORS.white : COLORS.espresso}
              />
              <Text
                style={[
                  styles.methodText,
                  authMethod === "email" && styles.methodTextActive,
                ]}
              >
                Email
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.methodBtn,
                authMethod === "phone" && styles.methodBtnActive,
              ]}
              onPress={() => {
                setAuthMethod("phone");
                setInlineError("");
              }}
              disabled={loading}
            >
              <Ionicons
                name="call-outline"
                size={16}
                color={authMethod === "phone" ? COLORS.white : COLORS.espresso}
              />
              <Text
                style={[
                  styles.methodText,
                  authMethod === "phone" && styles.methodTextActive,
                ]}
              >
                Số điện thoại
              </Text>
            </TouchableOpacity>
          </View>

          <ShakeView shakeKey={shakeCount} style={styles.formArea}>
            {isRegister && (
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Tên hiển thị</Text>
                <TextInput
                  style={[styles.pillInput, hasError && styles.pillInputError]}
                  placeholder="Nhập tên của bạn"
                  placeholderTextColor={COLORS.inkMuted}
                  value={displayName}
                  onChangeText={(t) => {
                    setDisplayName(t);
                    if (inlineError) setInlineError("");
                  }}
                  editable={!loading}
                  autoCapitalize="none"
                />
              </View>
            )}

            {isPhone ? (
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Số điện thoại</Text>
                <TextInput
                  style={[styles.pillInput, hasError && styles.pillInputError]}
                  placeholder="Nhập số điện thoại (VD: 0912345678)"
                  placeholderTextColor={COLORS.inkMuted}
                  keyboardType="phone-pad"
                  value={phone}
                  onChangeText={(t) => {
                    setPhone(t);
                    if (inlineError) setInlineError("");
                  }}
                  editable={!loading}
                />
              </View>
            ) : (
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Email</Text>
                <TextInput
                  style={[styles.pillInput, hasError && styles.pillInputError]}
                  placeholder={
                    isRegister ? "Nhập địa chỉ email" : "Nhập email của bạn"
                  }
                  placeholderTextColor={COLORS.inkMuted}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  value={email}
                  onChangeText={(t) => {
                    setEmail(t);
                    if (inlineError) setInlineError("");
                  }}
                  editable={!loading}
                />
              </View>
            )}

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Mật khẩu</Text>
              <View
                style={[styles.passwordWrap, hasError && styles.pillInputError]}
              >
                <TextInput
                  style={styles.passwordInput}
                  placeholder="Nhập mật khẩu"
                  placeholderTextColor={COLORS.inkMuted}
                  secureTextEntry={!showPassword}
                  value={password}
                  onChangeText={(t) => {
                    setPassword(t);
                    if (inlineError) setInlineError("");
                  }}
                  editable={!loading}
                />
                <TouchableOpacity
                  onPress={() => setShowPassword((prev) => !prev)}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <Ionicons
                    name={showPassword ? "eye-off-outline" : "eye-outline"}
                    size={20}
                    color={COLORS.espresso}
                  />
                </TouchableOpacity>
              </View>

              {(hasError || (!isRegister && !isPhone)) && (
                <View style={styles.errorAndForgotRow}>
                  <Text style={styles.errorText}>{inlineError}</Text>
                  {!isRegister && !isPhone && (
                    <TouchableOpacity onPress={handleForgot}>
                      <Text style={styles.forgotText}>Quên mật khẩu?</Text>
                    </TouchableOpacity>
                  )}
                </View>
              )}
            </View>

            <ScalePressable
              style={[styles.submitBtn, loading && { opacity: 0.75 }]}
              onPress={handleSubmit}
              disabled={loading}
              haptic="medium"
            >
              {loading ? (
                <ActivityIndicator color={COLORS.white} />
              ) : (
                <Text style={styles.submitText}>
                  {isRegister ? "Tiếp tục" : "Đăng nhập"}
                </Text>
              )}
            </ScalePressable>
          </ShakeView>
        </View>

        <TouchableOpacity
          style={styles.switchWrap}
          onPress={() => {
            setInlineError("");
            onChangeMode(isRegister ? "login" : "register");
          }}
        >
          <Text style={styles.switchBase}>
            {isRegister ? "Đã có tài khoản? " : "Chưa có tài khoản? "}
            <Text style={styles.switchHighlight}>
              {isRegister ? "Đăng nhập" : "Đăng ký"}
            </Text>
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.cream,
  },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: 24,
    justifyContent: "space-between",
  },
  topArea: {
    flex: 1,
    justifyContent: "center",
  },
  backRow: {
    position: "absolute",
    top: 4,
    left: 0,
    zIndex: 5,
    padding: 4,
  },
  progressRow13: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 20,
    marginTop: 4,
  },
  backIconSmall: {
    paddingRight: 2,
  },
  stepLabel13: {
    fontSize: 18,
    lineHeight: 24,
    fontFamily: FONT_FAMILY.displayBold,
    color: COLORS.espresso,
  },
  barsWrap13: {
    flex: 1,
    flexDirection: "row",
    gap: 8,
  },
  barFilled: {
    flex: 1,
    height: 12,
    borderRadius: 9999,
    backgroundColor: COLORS.terracotta,
  },
  barOutline: {
    flex: 1,
    height: 12,
    borderRadius: 9999,
    borderWidth: 2,
    borderColor: COLORS.espresso,
  },
  regHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  regCatImg: {
    width: 68,
    height: 70,
  },
  loginHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
    marginBottom: 18,
  },
  loginCatImg: {
    width: 90,
    height: 94,
  },
  heading: {
    fontSize: 26,
    lineHeight: 32,
    fontFamily: FONT_FAMILY.displayExtraBold,
    color: COLORS.espresso,
    letterSpacing: -0.25,
  },
  methodSwitcher: {
    flexDirection: "row",
    backgroundColor: COLORS.creamSoft,
    borderWidth: 2,
    borderColor: COLORS.espresso,
    borderRadius: 9999,
    padding: 4,
    marginBottom: 16,
    gap: 4,
  },
  methodBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 9,
    borderRadius: 9999,
  },
  methodBtnActive: {
    backgroundColor: COLORS.espresso,
  },
  methodText: {
    fontSize: 14,
    fontFamily: FONT_FAMILY.bodyBold,
    color: COLORS.espresso,
  },
  methodTextActive: {
    color: COLORS.white,
  },
  formArea: {
    gap: 14,
  },
  fieldGroup: {
    gap: 7,
  },
  label: {
    fontSize: 14,
    lineHeight: 18,
    fontFamily: FONT_FAMILY.bodyBold,
    color: COLORS.espresso,
  },
  pillInput: {
    backgroundColor: COLORS.white,
    borderWidth: 2,
    borderColor: COLORS.espresso,
    borderRadius: 9999,
    height: 52,
    paddingHorizontal: 18,
    fontSize: 15,
    fontFamily: FONT_FAMILY.bodySemiBold,
    color: COLORS.espresso,
  },
  passwordWrap: {
    backgroundColor: COLORS.white,
    borderWidth: 2,
    borderColor: COLORS.espresso,
    borderRadius: 9999,
    height: 52,
    paddingLeft: 18,
    paddingRight: 16,
    flexDirection: "row",
    alignItems: "center",
  },
  passwordInput: {
    flex: 1,
    fontSize: 15,
    fontFamily: FONT_FAMILY.bodySemiBold,
    color: COLORS.espresso,
    paddingRight: 10,
  },
  pillInputError: {
    borderColor: COLORS.errorRed,
  },
  errorAndForgotRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 10,
  },
  errorText: {
    flex: 1,
    color: COLORS.errorText,
    fontSize: 13,
    lineHeight: 18,
    fontFamily: FONT_FAMILY.bodySemiBold,
  },
  forgotText: {
    color: COLORS.terracottaDark,
    fontSize: 13,
    lineHeight: 18,
    fontFamily: FONT_FAMILY.bodyBold,
  },
  submitBtn: {
    backgroundColor: COLORS.terracotta,
    height: 56,
    borderRadius: 9999,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 6,
  },
  submitText: {
    color: COLORS.white,
    fontSize: 16,
    lineHeight: 24,
    fontFamily: FONT_FAMILY.displayBold,
  },
  switchWrap: {
    alignItems: "center",
    paddingTop: 16,
    paddingBottom: 8,
  },
  switchBase: {
    fontSize: 15,
    lineHeight: 22,
    color: COLORS.espresso,
    fontFamily: FONT_FAMILY.bodySemiBold,
  },
  switchHighlight: {
    color: COLORS.terracottaDark,
    fontFamily: FONT_FAMILY.bodyBold,
  },
});
