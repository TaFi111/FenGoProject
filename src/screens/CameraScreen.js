import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Easing,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { CameraView } from "expo-camera";
import * as Haptics from "expo-haptics";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ScalePressable } from "../components/MotionPrimitives";
import { COLORS, FONT_FAMILY } from "../theme/tokens";

export default function CameraScreen({
  permission,
  onRequestPermission,
  locationLabel,
  onRefreshLocation,
  onOpenFriends,
  onPhotoCaptured,
}) {
  const insets = useSafeAreaInsets();
  const cameraRef = useRef(null);
  const [facing, setFacing] = useState("back");
  const [flash, setFlash] = useState("off");
  const [capturing, setCapturing] = useState(false);

  const bracketPulse = useRef(new Animated.Value(0.85)).current;
  const flashOverlay = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(bracketPulse, {
          toValue: 1,
          duration: 1300,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(bracketPulse, {
          toValue: 0.72,
          duration: 1300,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [bracketPulse]);

  const handleTakePicture = async () => {
    if (!cameraRef.current || capturing) return;
    try {
      setCapturing(true);
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

      flashOverlay.setValue(0.7);
      Animated.timing(flashOverlay, {
        toValue: 0,
        duration: 240,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }).start();

      const data = await cameraRef.current.takePictureAsync({
        base64: true,
        quality: 0.5,
      });
      if (data) {
        onPhotoCaptured(data);
      }
    } catch (err) {
      console.log("Capture failed:", err?.message || err);
    } finally {
      setCapturing(false);
    }
  };

  const toggleFlash = () => {
    setFlash((prev) => (prev === "off" ? "on" : "off"));
  };

  const toggleFacing = () => {
    setFacing((prev) => (prev === "back" ? "front" : "back"));
  };

  const isGranted = Boolean(permission?.granted);

  return (
    <View style={[styles.container, { paddingTop: insets.top + 8 }]}>
      {/* Top Bar: Location Pill + Friends Button */}
      <View style={styles.topBar}>
        <ScalePressable
          style={styles.locationPill}
          contentStyle={styles.locationContent}
          onPress={onRefreshLocation}
          scaleTo={0.95}
        >
          <Ionicons name="location-sharp" size={17} color={COLORS.terracotta} />
          <Text style={styles.locationText} numberOfLines={1}>
            {locationLabel || "Đang định vị..."}
          </Text>
        </ScalePressable>

        <ScalePressable
          style={styles.friendsBtn}
          onPress={onOpenFriends}
          scaleTo={0.92}
          accessibilityLabel="Bạn bè"
        >
          <Ionicons name="people" size={19} color={COLORS.espresso} />
        </ScalePressable>
      </View>

      {/* Generous Full-Width Camera Viewfinder */}
      <View style={styles.centerArea}>
        <View style={styles.bracketBox}>
          <Animated.View
            style={[styles.corner, styles.cornerTL, { opacity: bracketPulse }]}
            pointerEvents="none"
          />
          <Animated.View
            style={[styles.corner, styles.cornerTR, { opacity: bracketPulse }]}
            pointerEvents="none"
          />
          <Animated.View
            style={[styles.corner, styles.cornerBL, { opacity: bracketPulse }]}
            pointerEvents="none"
          />
          <Animated.View
            style={[styles.corner, styles.cornerBR, { opacity: bracketPulse }]}
            pointerEvents="none"
          />

          <View style={styles.viewfinderInner}>
            {isGranted ? (
              <CameraView
                ref={cameraRef}
                style={styles.camera}
                facing={facing}
                flash={flash}
              />
            ) : (
              <View style={styles.permissionFallback}>
                <Ionicons
                  name="camera-outline"
                  size={44}
                  color={COLORS.cream}
                />
                <Text style={styles.permTitle}>Cần quyền Máy ảnh</Text>
                <Text style={styles.permDesc}>
                  Chụp ảnh trực tiếp tại hiện trường để lưu vào bộ sưu tập.
                </Text>
                <ScalePressable
                  style={styles.permBtn}
                  onPress={onRequestPermission}
                >
                  <Text style={styles.permBtnText}>Cấp quyền Camera</Text>
                </ScalePressable>
              </View>
            )}

            <Animated.View
              pointerEvents="none"
              style={[
                StyleSheet.absoluteFill,
                { backgroundColor: COLORS.white, opacity: flashOverlay },
              ]}
            />
          </View>
        </View>

        {/* Controls Row: Flash | Shutter | Flip */}
        <View style={styles.controlsRow}>
          <ScalePressable
            style={[
              styles.sideCtrlBtn,
              flash === "on" && styles.sideCtrlBtnActive,
            ]}
            onPress={toggleFlash}
            disabled={!isGranted}
            scaleTo={0.9}
          >
            <Ionicons
              name="flash-sharp"
              size={20}
              color={flash === "on" ? COLORS.white : COLORS.espresso}
            />
          </ScalePressable>

          <ScalePressable
            style={[
              styles.shutterOuter,
              (!isGranted || capturing) && { opacity: 0.55 },
            ]}
            contentStyle={{ width: "100%", height: "100%" }}
            onPress={handleTakePicture}
            disabled={!isGranted || capturing}
            scaleTo={0.9}
            haptic="medium"
          >
            <View style={styles.shutterInner}>
              {capturing && <ActivityIndicator color={COLORS.espresso} />}
            </View>
          </ScalePressable>

          <ScalePressable
            style={styles.sideCtrlBtn}
            onPress={toggleFacing}
            disabled={!isGranted}
            scaleTo={0.9}
          >
            <Ionicons name="sync" size={20} color={COLORS.espresso} />
          </ScalePressable>
        </View>
      </View>
    </View>
  );
}

const BRACKET_SIZE = 38;
const BRACKET_THICKNESS = 3;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.espresso,
    paddingHorizontal: 14,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  locationPill: {
    backgroundColor: COLORS.cream,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 9999,
    maxWidth: "76%",
  },
  locationContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  locationText: {
    color: COLORS.espresso,
    fontSize: 14,
    lineHeight: 18,
    fontFamily: FONT_FAMILY.bodyBold,
  },
  friendsBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.cream,
    justifyContent: "center",
    alignItems: "center",
  },
  centerArea: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 22,
    paddingBottom: 6,
  },
  bracketBox: {
    width: "100%",
    aspectRatio: 0.9,
    padding: 10,
    position: "relative",
    justifyContent: "center",
    alignItems: "center",
  },
  corner: {
    position: "absolute",
    width: BRACKET_SIZE,
    height: BRACKET_SIZE,
    borderColor: COLORS.cream,
    zIndex: 5,
  },
  cornerTL: {
    top: 0,
    left: 0,
    borderTopWidth: BRACKET_THICKNESS,
    borderLeftWidth: BRACKET_THICKNESS,
  },
  cornerTR: {
    top: 0,
    right: 0,
    borderTopWidth: BRACKET_THICKNESS,
    borderRightWidth: BRACKET_THICKNESS,
  },
  cornerBL: {
    bottom: 0,
    left: 0,
    borderBottomWidth: BRACKET_THICKNESS,
    borderLeftWidth: BRACKET_THICKNESS,
  },
  cornerBR: {
    bottom: 0,
    right: 0,
    borderBottomWidth: BRACKET_THICKNESS,
    borderRightWidth: BRACKET_THICKNESS,
  },
  viewfinderInner: {
    width: "100%",
    height: "100%",
    borderRadius: 28,
    overflow: "hidden",
    backgroundColor: COLORS.espressoSurface,
  },
  camera: {
    flex: 1,
  },
  permissionFallback: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
    gap: 10,
  },
  permTitle: {
    color: COLORS.cream,
    fontSize: 18,
    fontFamily: FONT_FAMILY.displayBold,
  },
  permDesc: {
    color: COLORS.inkOnDarkMuted,
    fontSize: 13,
    fontFamily: FONT_FAMILY.bodySemiBold,
    textAlign: "center",
    lineHeight: 19,
  },
  permBtn: {
    marginTop: 6,
    backgroundColor: COLORS.terracotta,
    paddingVertical: 11,
    paddingHorizontal: 20,
    borderRadius: 9999,
  },
  permBtnText: {
    color: COLORS.white,
    fontFamily: FONT_FAMILY.displayBold,
    fontSize: 14,
  },
  controlsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 26,
    paddingVertical: 4,
  },
  sideCtrlBtn: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: COLORS.cream,
    justifyContent: "center",
    alignItems: "center",
  },
  sideCtrlBtnActive: {
    backgroundColor: COLORS.terracotta,
  },
  shutterOuter: {
    width: 82,
    height: 82,
    borderRadius: 41,
    backgroundColor: COLORS.terracotta,
    justifyContent: "center",
    alignItems: "center",
    padding: 6,
  },
  shutterInner: {
    width: "100%",
    height: "100%",
    borderRadius: 9999,
    backgroundColor: COLORS.cream,
    borderWidth: 2,
    borderColor: COLORS.espresso,
    justifyContent: "center",
    alignItems: "center",
  },
});
