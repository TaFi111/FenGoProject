import React, { useEffect, useRef } from "react";
import { Animated, Easing, Image, StyleSheet, View } from "react-native";
import Svg, {
  Circle,
  G,
  Path,
  Rect,
  Text as SvgText,
} from "react-native-svg";
import { GEO_34_COLLECTIONS } from "../../data/geo34";
import { MAP_VIEWBOX, PROVINCE_MAP_DATA } from "../../data/vietnamMapPaths";
import { COLORS } from "../theme/tokens";

const VIETNAM_MAP_BASE = require("../../assets/figma/vietnam-map-base.png");
const AnimatedG = Animated.createAnimatedComponent(G);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

export default function VietnamFogMap({
  geoAlbums = {},
  selectedProvinceId = null,
  spawnProvinceId = null,
  currentLocationProvinceId = null,
  mode = "explore", // "select" | "explore"
  onSelectProvince,
  onPressProvince,
  compact = false,
}) {
  const pulse = useRef(new Animated.Value(0)).current;
  const pinBounce = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 1350,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: false,
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 1350,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: false,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  const highlightedId = selectedProvinceId || spawnProvinceId;

  useEffect(() => {
    pinBounce.setValue(0);
    Animated.spring(pinBounce, {
      toValue: 1,
      tension: 180,
      friction: 6,
      useNativeDriver: false,
    }).start();
  }, [highlightedId, pinBounce]);

  const highlightedProvince = GEO_34_COLLECTIONS.find(
    (g) => g.id === highlightedId
  );
  const highlightedMapInfo = highlightedId
    ? PROVINCE_MAP_DATA[highlightedId]
    : null;

  const locationMapInfo =
    currentLocationProvinceId && currentLocationProvinceId !== highlightedId
      ? PROVINCE_MAP_DATA[currentLocationProvinceId]
      : null;

  const handleProvincePress = (province) => {
    if (mode === "select" && onSelectProvince) {
      onSelectProvince(province);
    } else if (onPressProvince) {
      onPressProvince(province);
    }
  };

  const haloR = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [9, 17],
  });
  const haloOpacity = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.55, 0.12],
  });
  const pinTranslateY = pinBounce.interpolate({
    inputRange: [0, 1],
    outputRange: [-16, 0],
  });

  return (
    <View style={[styles.outer, compact ? styles.outerCompact : styles.outerFull]}>
      <View style={styles.mapFrame}>
        {/* Exact Figma Vietnam Map (all provinces + Hoang Sa, Truong Sa, Phu Quoc, Con Dao) */}
        <Image
          source={VIETNAM_MAP_BASE}
          style={styles.mapImage}
          resizeMode="contain"
        />

        {/* Exact SVG province boundary overlay */}
        <Svg
          width="100%"
          height="100%"
          viewBox={`0 0 ${MAP_VIEWBOX.width} ${MAP_VIEWBOX.height}`}
          style={StyleSheet.absoluteFill}
        >
          {GEO_34_COLLECTIONS.map((geo) => {
            const pData = PROVINCE_MAP_DATA[geo.id];
            if (!pData) return null;

            const isSelected = geo.id === highlightedId;
            const isUnlocked = (geoAlbums[geo.id]?.photos?.length || 0) > 0;

            let fill = "transparent";
            let fillOpacity = 1;
            let stroke = "transparent";
            let strokeWidth = 0;

            if (isSelected) {
              fill = COLORS.terracotta;
              fillOpacity = 0.9;
              stroke = "#F2B694";
              strokeWidth = 1.4;
            } else if (isUnlocked) {
              fill = COLORS.gold;
              fillOpacity = 0.56;
              stroke = "#EED28E";
              strokeWidth = 1;
            }

            return (
              <G key={geo.id} onPress={() => handleProvincePress(geo)}>
                {pData.paths.map((d, idx) => (
                  <Path
                    key={`${geo.id}_${idx}`}
                    d={d}
                    fill={fill}
                    fillOpacity={fillOpacity}
                    stroke={stroke}
                    strokeWidth={strokeWidth}
                    strokeLinejoin="round"
                  />
                ))}
                {/* Larger touch target at province centroid */}
                <Circle
                  cx={pData.centroid.x}
                  cy={pData.centroid.y}
                  r={18}
                  fill="transparent"
                />
              </G>
            );
          })}

          {/* Secondary live GPS location dot (if different from selected/spawn) */}
          {locationMapInfo?.centroid && (
            <G pointerEvents="none">
              <AnimatedCircle
                cx={locationMapInfo.centroid.x}
                cy={locationMapInfo.centroid.y}
                r={haloR}
                fill={COLORS.streetTeal}
                fillOpacity={haloOpacity}
              />
              <Circle
                cx={locationMapInfo.centroid.x}
                cy={locationMapInfo.centroid.y}
                r={6}
                fill={COLORS.streetTeal}
                stroke={COLORS.cream}
                strokeWidth={2}
              />
            </G>
          )}

          {/* Selected / Spawn Province: Position Dot + Bouncing Pin + Floating Label Pill */}
          {highlightedProvince && highlightedMapInfo?.centroid && (
            <G pointerEvents="none">
              {/* Pulsing position dot right inside the selected province */}
              <AnimatedCircle
                cx={highlightedMapInfo.centroid.x}
                cy={highlightedMapInfo.centroid.y}
                r={haloR}
                fill={COLORS.cream}
                fillOpacity={haloOpacity}
              />
              <Circle
                cx={highlightedMapInfo.centroid.x}
                cy={highlightedMapInfo.centroid.y}
                r={6}
                fill={COLORS.terracotta}
                stroke={COLORS.cream}
                strokeWidth={2.4}
              />
              <Circle
                cx={highlightedMapInfo.centroid.x}
                cy={highlightedMapInfo.centroid.y}
                r={2.2}
                fill={COLORS.cream}
              />

              {/* Bouncing Teardrop Pin + Pill Label */}
              <AnimatedG y={pinTranslateY}>
                {(() => {
                  const cx = highlightedMapInfo.centroid.x;
                  const cy = highlightedMapInfo.centroid.y;
                  const labelText = highlightedProvince.name;
                  const pillW = Math.max(82, labelText.length * 8.4 + 22);
                  // Keep pill comfortably inside 574px viewBox
                  const placeLeft = cx > 360;
                  const pillX = placeLeft ? cx - pillW - 18 : cx + 18;
                  const pillY = Math.max(18, cy - 22);

                  return (
                    <G>
                      <Path
                        d={`M${cx},${cy - 4} C${cx - 15},${cy - 20} ${cx - 16},${cy - 40} ${cx},${cy - 40} C${cx + 16},${cy - 40} ${cx + 15},${cy - 20} ${cx},${cy - 4} Z`}
                        fill={COLORS.terracotta}
                        stroke={COLORS.cream}
                        strokeWidth={3}
                      />
                      <Circle cx={cx} cy={cy - 27} r={5.2} fill={COLORS.cream} />

                      {!compact && (
                        <G>
                          <Rect
                            x={pillX}
                            y={pillY}
                            width={pillW}
                            height={26}
                            rx={13}
                            fill={COLORS.cream}
                            stroke={COLORS.espresso}
                            strokeWidth={2}
                          />
                          <SvgText
                            x={pillX + pillW / 2}
                            y={pillY + 17}
                            textAnchor="middle"
                            fontSize={12.5}
                            fontWeight="800"
                            fill={COLORS.espresso}
                          >
                            {labelText}
                          </SvgText>
                        </G>
                      )}
                    </G>
                  );
                })()}
              </AnimatedG>
            </G>
          )}
        </Svg>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
  outerFull: {
    height: 396,
  },
  outerCompact: {
    height: 255,
  },
  mapFrame: {
    height: "100%",
    aspectRatio: 574 / 608,
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
  },
  mapImage: {
    width: "100%",
    height: "100%",
  },
});
