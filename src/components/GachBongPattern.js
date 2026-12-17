import React from "react";
import { StyleSheet, View } from "react-native";
import Svg, { Circle, Defs, G, Path, Pattern, Rect } from "react-native-svg";

export default function GachBongPattern({ variant = "dark" }) {
  const isLight = variant === "light";
  const strokeColor = isLight ? "#8A6D57" : "#FFF3DC";
  const opacity = isLight ? 0.15 : 0.10;
  const size = isLight ? 192 : 224;
  const patternId = `gachBong_${variant}`;

  return (
    <View
      style={[styles.container, { width: size, height: size }]}
      pointerEvents="none"
    >
      <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <Defs>
          <Pattern
            id={patternId}
            width={52}
            height={52}
            patternUnits="userSpaceOnUse"
          >
            <Rect
              x={1}
              y={1}
              width={50}
              height={50}
              fill="none"
              stroke={strokeColor}
              strokeWidth={1}
              strokeOpacity={opacity}
            />
            <G opacity={opacity}>
              <Path
                d="M26 8 C30 14, 30 20, 26 26 C22 20, 22 14, 26 8 Z"
                fill={strokeColor}
              />
              <Path
                d="M26 44 C30 38, 30 32, 26 26 C22 32, 22 38, 26 44 Z"
                fill={strokeColor}
              />
              <Path
                d="M8 26 C14 22, 20 22, 26 26 C20 30, 14 30, 8 26 Z"
                fill={strokeColor}
              />
              <Path
                d="M44 26 C38 22, 32 22, 26 26 C32 30, 38 30, 44 26 Z"
                fill={strokeColor}
              />
              <Path
                d="M12 12 C18 14, 22 18, 26 26 C18 22, 14 18, 12 12 Z"
                fill="none"
                stroke={strokeColor}
                strokeWidth={1.1}
              />
              <Path
                d="M40 12 C34 14, 30 18, 26 26 C34 22, 38 18, 40 12 Z"
                fill="none"
                stroke={strokeColor}
                strokeWidth={1.1}
              />
              <Path
                d="M12 40 C18 38, 22 34, 26 26 C18 30, 14 34, 12 40 Z"
                fill="none"
                stroke={strokeColor}
                strokeWidth={1.1}
              />
              <Path
                d="M40 40 C34 38, 30 34, 26 26 C34 30, 38 34, 40 40 Z"
                fill="none"
                stroke={strokeColor}
                strokeWidth={1.1}
              />
              <Circle cx={26} cy={26} r={3.2} fill={strokeColor} />
            </G>
          </Pattern>
        </Defs>
        <Rect x={0} y={0} width={size} height={size} fill={`url(#${patternId})`} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    top: -16,
    right: -16,
    overflow: "hidden",
  },
});
