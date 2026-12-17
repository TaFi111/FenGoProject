import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { COLORS, FONT_FAMILY } from "../theme/tokens";
import { ScalePressable } from "./MotionPrimitives";

const TABS = [
  { key: "collection", label: "Bộ sưu tập" },
  { key: "camera", label: "Camera" },
  { key: "profile", label: "Hồ sơ" },
];

export default function BottomNavBar({ activeTab, onChangeTab }) {
  const insets = useSafeAreaInsets();

  const renderIcon = (key, active) => {
    const color = active ? COLORS.white : COLORS.espresso;
    if (key === "collection") {
      return (
        <Ionicons
          name={active ? "images" : "images-outline"}
          size={20}
          color={color}
        />
      );
    }
    if (key === "camera") {
      return (
        <Ionicons
          name={active ? "camera" : "camera-outline"}
          size={21}
          color={color}
        />
      );
    }
    return <Ionicons name="paw" size={20} color={color} />;
  };

  return (
    <View
      style={[
        styles.bar,
        { paddingBottom: Math.max(insets.bottom, 8) },
      ]}
    >
      {TABS.map((item) => {
        const active = activeTab === item.key;
        return (
          <ScalePressable
            key={item.key}
            style={[styles.tabItem, active && styles.tabItemActive]}
            contentStyle={styles.tabInner}
            scaleTo={0.93}
            haptic="light"
            onPress={() => onChangeTab(item.key)}
          >
            {renderIcon(item.key, active)}
            <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>
              {item.label}
            </Text>
          </ScalePressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    backgroundColor: COLORS.cream,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingTop: 8,
    paddingHorizontal: 16,
    gap: 8,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.18,
    shadowRadius: 8,
    elevation: 12,
  },
  tabItem: {
    flex: 1,
    borderRadius: 16,
    paddingVertical: 8,
  },
  tabItemActive: {
    backgroundColor: COLORS.terracotta,
  },
  tabInner: {
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  tabLabel: {
    fontSize: 12,
    lineHeight: 16,
    fontFamily: FONT_FAMILY.bodyBold,
    color: COLORS.espresso,
    textAlign: "center",
  },
  tabLabelActive: {
    color: COLORS.white,
  },
});
