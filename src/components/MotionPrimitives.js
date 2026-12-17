import React, { useEffect, useRef } from "react";
import { Animated, Easing, Pressable } from "react-native";
import * as Haptics from "expo-haptics";
import { SparkleIcon } from "./FenGoStickers";
import { COLORS } from "../theme/tokens";

export function ScalePressable({
  children,
  onPress,
  disabled = false,
  style,
  contentStyle,
  scaleTo = 0.96,
  haptic = "light", // "light" | "medium" | "none"
  accessibilityLabel,
}) {
  const scale = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    if (disabled) return;
    Animated.spring(scale, {
      toValue: scaleTo,
      tension: 260,
      friction: 7,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scale, {
      toValue: 1,
      tension: 220,
      friction: 6,
      useNativeDriver: true,
    }).start();
  };

  const handlePress = () => {
    if (disabled) return;
    if (haptic === "light") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    } else if (haptic === "medium") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    }
    if (onPress) onPress();
  };

  return (
    <Pressable
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled}
      accessibilityLabel={accessibilityLabel}
      style={style}
    >
      <Animated.View
        style={[
          {
            transform: [{ scale }],
            alignItems: "center",
            justifyContent: "center",
          },
          contentStyle,
        ]}
      >
        {children}
      </Animated.View>
    </Pressable>
  );
}

export function FadeSlideView({
  children,
  delay = 0,
  distance = 16,
  duration = 360,
  style,
}) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(distance)).current;

  useEffect(() => {
    opacity.setValue(0);
    translateY.setValue(distance);
    const anim = Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration,
        delay,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration,
        delay,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]);
    anim.start();
    return () => anim.stop();
  }, [delay, distance, duration, opacity, translateY]);

  return (
    <Animated.View
      style={[
        style,
        {
          opacity,
          transform: [{ translateY }],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}

export function FloatingSparkle({
  size = 24,
  color = COLORS.cream,
  delay = 0,
  style,
}) {
  const prog = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(prog, {
          toValue: 1,
          duration: 1500,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(prog, {
          toValue: 0,
          duration: 1500,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [delay, prog]);

  const scale = prog.interpolate({
    inputRange: [0, 1],
    outputRange: [0.84, 1.16],
  });
  const opacity = prog.interpolate({
    inputRange: [0, 1],
    outputRange: [0.68, 1],
  });
  const rotate = prog.interpolate({
    inputRange: [0, 1],
    outputRange: ["-8deg", "8deg"],
  });

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        style,
        {
          opacity,
          transform: [{ scale }, { rotate }],
        },
      ]}
    >
      <SparkleIcon size={size} color={color} />
    </Animated.View>
  );
}

export function BobbingView({ children, range = 4, duration = 2400, style }) {
  const y = useRef(new Animated.Value(-range)).current;

  useEffect(() => {
    const half = Math.round(duration / 2);
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(y, {
          toValue: range,
          duration: half,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(y, {
          toValue: -range,
          duration: half,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [duration, range, y]);

  return (
    <Animated.View style={[style, { transform: [{ translateY: y }] }]}>
      {children}
    </Animated.View>
  );
}

export function ShakeView({ children, shakeKey = 0, style }) {
  const x = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!shakeKey) return;
    Animated.sequence([
      Animated.timing(x, { toValue: -10, duration: 55, useNativeDriver: true }),
      Animated.timing(x, { toValue: 10, duration: 55, useNativeDriver: true }),
      Animated.timing(x, { toValue: -6, duration: 55, useNativeDriver: true }),
      Animated.timing(x, { toValue: 6, duration: 55, useNativeDriver: true }),
      Animated.timing(x, { toValue: 0, duration: 55, useNativeDriver: true }),
    ]).start();
  }, [shakeKey, x]);

  return (
    <Animated.View style={[style, { transform: [{ translateX: x }] }]}>
      {children}
    </Animated.View>
  );
}

export function AnimatedProgressBar({
  progress = 0,
  height = 14,
  trackColor = COLORS.espressoSurface,
  fillColor = COLORS.gold,
  style,
}) {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const clamped = Math.min(1, Math.max(0, progress));
    Animated.timing(anim, {
      toValue: clamped,
      duration: 700,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [anim, progress]);

  const widthPct = anim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0%", "100%"],
  });

  return (
    <Animated.View
      style={[
        {
          width: "100%",
          height,
          borderRadius: 9999,
          backgroundColor: trackColor,
          overflow: "hidden",
        },
        style,
      ]}
    >
      <Animated.View
        style={{
          height: "100%",
          width: widthPct,
          backgroundColor: fillColor,
          borderRadius: 9999,
        }}
      />
    </Animated.View>
  );
}
