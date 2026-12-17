import React from "react";
import { Text as RNText, View } from "react-native";
import Svg, {
  Circle,
  Ellipse,
  G,
  Path,
  Rect,
  Text as SvgText,
} from "react-native-svg";
import { COLORS } from "../theme/tokens";

export function FenGoWordmark({ size = 46, outlined = true }) {
  if (!outlined) {
    return (
      <RNText
        style={{
          fontSize: size,
          fontWeight: "900",
          color: COLORS.terracotta,
          letterSpacing: -0.8,
        }}
      >
        FenGo
      </RNText>
    );
  }

  const width = size * 3.8;
  const height = size * 1.45;
  return (
    <Svg width={width} height={height} viewBox="0 0 220 80">
      <SvgText
        x={110}
        y={58}
        textAnchor="middle"
        fontSize={52}
        fontWeight="900"
        fill={COLORS.terracotta}
        stroke={COLORS.cream}
        strokeWidth={9}
        strokeLinejoin="round"
        paintOrder="stroke"
      >
        FenGo
      </SvgText>
      <SvgText
        x={110}
        y={58}
        textAnchor="middle"
        fontSize={52}
        fontWeight="900"
        fill={COLORS.terracotta}
      >
        FenGo
      </SvgText>
    </Svg>
  );
}

export function SparkleIcon({ size = 20, color = COLORS.cream }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d="M12 1.5 L14.4 9.6 L22.5 12 L14.4 14.4 L12 22.5 L9.6 14.4 L1.5 12 L9.6 9.6 Z"
        fill={color}
      />
    </Svg>
  );
}

export function CatWavingSticker({ size = 64 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 80 80">
      {/* White sticker outline */}
      <G>
        <Circle cx={40} cy={42} r={28} fill={COLORS.white} />
        <Path
          d="M18 32 L21 12 L34 22 L46 22 L59 12 L62 32 Z"
          fill={COLORS.white}
          stroke={COLORS.white}
          strokeWidth={6}
          strokeLinejoin="round"
        />
      </G>
      {/* Ears */}
      <Path
        d="M21 30 L23 14 L35 23 Z"
        fill="#E89149"
        stroke={COLORS.espresso}
        strokeWidth={2.5}
        strokeLinejoin="round"
      />
      <Path
        d="M59 30 L57 14 L45 23 Z"
        fill="#E89149"
        stroke={COLORS.espresso}
        strokeWidth={2.5}
        strokeLinejoin="round"
      />
      {/* Body & Head */}
      <Ellipse
        cx={40}
        cy={54}
        rx={17}
        ry={14}
        fill="#FFF5E4"
        stroke={COLORS.espresso}
        strokeWidth={2.5}
      />
      <Circle
        cx={40}
        cy={36}
        r={18}
        fill="#FFF5E4"
        stroke={COLORS.espresso}
        strokeWidth={2.5}
      />
      {/* Calico forehead patches */}
      <Path d="M25 26 C30 20, 38 20, 40 24 C36 28, 29 29, 25 26 Z" fill="#E89149" />
      <Path d="M44 21 C50 21, 55 25, 56 30 C50 29, 46 26, 44 21 Z" fill="#E89149" />
      {/* Happy closed eyes */}
      <Path
        d="M31 35 Q34 31 37 35"
        fill="none"
        stroke={COLORS.espresso}
        strokeWidth={2.3}
        strokeLinecap="round"
      />
      <Path
        d="M43 35 Q46 31 49 35"
        fill="none"
        stroke={COLORS.espresso}
        strokeWidth={2.3}
        strokeLinecap="round"
      />
      {/* Cheeks & smile */}
      <Circle cx={28} cy={40} r={2.8} fill="#F4A393" />
      <Circle cx={52} cy={40} r={2.8} fill="#F4A393" />
      <Path
        d="M37 40 Q40 43 43 40"
        fill="none"
        stroke={COLORS.espresso}
        strokeWidth={2}
        strokeLinecap="round"
      />
      {/* Collar + bell */}
      <Path
        d="M27 50 Q40 54 53 50"
        fill="none"
        stroke={COLORS.terracotta}
        strokeWidth={4}
        strokeLinecap="round"
      />
      <Circle
        cx={40}
        cy={54}
        r={3.5}
        fill={COLORS.gold}
        stroke={COLORS.espresso}
        strokeWidth={1.6}
      />
      {/* Waving paw */}
      <Ellipse
        cx={59}
        cy={43}
        rx={5.5}
        ry={7}
        fill="#FFF5E4"
        stroke={COLORS.espresso}
        strokeWidth={2.3}
      />
    </Svg>
  );
}

export function CatGrumpySticker({ size = 34 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <Path
        d="M14 26 L16 10 L28 19 L36 19 L48 10 L50 26 C55 34, 52 52, 32 52 C12 52, 9 34, 14 26 Z"
        fill="#F4C794"
        stroke={COLORS.espresso}
        strokeWidth={2.5}
        strokeLinejoin="round"
      />
      <Path d="M18 22 L20 14 L27 20 Z" fill="#DF6129" />
      <Path d="M46 22 L44 14 L37 20 Z" fill="#DF6129" />
      {/* Grumpy eyes */}
      <Path d="M21 29 L28 32" stroke={COLORS.espresso} strokeWidth={2.4} strokeLinecap="round" />
      <Path d="M43 29 L36 32" stroke={COLORS.espresso} strokeWidth={2.4} strokeLinecap="round" />
      <Circle cx={24} cy={35} r={2.3} fill={COLORS.espresso} />
      <Circle cx={40} cy={35} r={2.3} fill={COLORS.espresso} />
      {/* Nose & frown */}
      <Path d="M30 38 L34 38 L32 40 Z" fill={COLORS.terracotta} />
      <Path
        d="M27 44 Q32 40 37 44"
        fill="none"
        stroke={COLORS.espresso}
        strokeWidth={2.2}
        strokeLinecap="round"
      />
      {/* Whiskers */}
      <Path d="M13 36 L20 37 M13 41 L20 40" stroke={COLORS.espresso} strokeWidth={1.7} />
      <Path d="M51 36 L44 37 M51 41 L44 40" stroke={COLORS.espresso} strokeWidth={1.7} />
    </Svg>
  );
}

export function CatCameraSticker({ size = 96 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 110 110">
      {/* Sticker backing */}
      <Circle cx={55} cy={58} r={42} fill={COLORS.white} />
      <Path d="M24 38 L27 14 L45 27 L65 27 L83 14 L86 38 Z" fill={COLORS.white} />
      {/* Ears */}
      <Path
        d="M27 37 L29 18 L44 29 Z"
        fill="#E89149"
        stroke={COLORS.espresso}
        strokeWidth={2.8}
        strokeLinejoin="round"
      />
      <Path
        d="M83 37 L81 18 L66 29 Z"
        fill="#E89149"
        stroke={COLORS.espresso}
        strokeWidth={2.8}
        strokeLinejoin="round"
      />
      {/* Body */}
      <Ellipse
        cx={55}
        cy={77}
        rx={25}
        ry={18}
        fill="#FFF5E4"
        stroke={COLORS.espresso}
        strokeWidth={2.8}
      />
      {/* Head */}
      <Ellipse
        cx={55}
        cy={46}
        rx={26}
        ry={22}
        fill="#FFF5E4"
        stroke={COLORS.espresso}
        strokeWidth={2.8}
      />
      <Path d="M34 32 C40 24, 52 24, 54 30 C48 34, 39 35, 34 32 Z" fill="#E89149" />
      {/* Eyes & smile */}
      <Circle cx={44} cy={45} r={3} fill={COLORS.espresso} />
      <Circle cx={66} cy={45} r={3} fill={COLORS.espresso} />
      <Circle cx={38} cy={51} r={3.5} fill="#F4A393" />
      <Circle cx={72} cy={51} r={3.5} fill="#F4A393" />
      <Path
        d="M50 50 Q55 55 60 50"
        fill="none"
        stroke={COLORS.espresso}
        strokeWidth={2.3}
        strokeLinecap="round"
      />
      {/* Retro Camera */}
      <Rect
        x={35}
        y={58}
        width={40}
        height={26}
        rx={6}
        fill="#D89A5B"
        stroke={COLORS.espresso}
        strokeWidth={2.6}
      />
      <Rect x={39} y={54} width={10} height={5} rx={2} fill={COLORS.espresso} />
      <Circle
        cx={55}
        cy={71}
        r={8.5}
        fill={COLORS.cream}
        stroke={COLORS.espresso}
        strokeWidth={2.5}
      />
      <Circle cx={55} cy={71} r={4.2} fill={COLORS.espresso} />
      {/* Cute paws holding camera */}
      <Circle cx={34} cy={72} r={5.5} fill="#FFF5E4" stroke={COLORS.espresso} strokeWidth={2.4} />
      <Circle cx={76} cy={72} r={5.5} fill="#FFF5E4" stroke={COLORS.espresso} strokeWidth={2.4} />
    </Svg>
  );
}

export function ShibaPinSticker({ size = 96 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 110 110">
      <Circle cx={55} cy={58} r={42} fill={COLORS.white} />
      {/* Shiba ears */}
      <Path
        d="M32 36 L34 15 L49 28 Z"
        fill="#DF8A3E"
        stroke={COLORS.espresso}
        strokeWidth={2.8}
        strokeLinejoin="round"
      />
      <Path
        d="M78 36 L76 15 L61 28 Z"
        fill="#DF8A3E"
        stroke={COLORS.espresso}
        strokeWidth={2.8}
        strokeLinejoin="round"
      />
      {/* Body */}
      <Ellipse
        cx={58}
        cy={78}
        rx={23}
        ry={17}
        fill="#DF8A3E"
        stroke={COLORS.espresso}
        strokeWidth={2.8}
      />
      <Ellipse cx={58} cy={80} rx={14} ry={12} fill="#FFF5E4" />
      {/* Head */}
      <Ellipse
        cx={55}
        cy={45}
        rx={24}
        ry={20}
        fill="#DF8A3E"
        stroke={COLORS.espresso}
        strokeWidth={2.8}
      />
      <Path
        d="M33 48 C36 39, 48 40, 55 44 C62 40, 74 39, 77 48 C75 61, 64 65, 55 65 C46 65, 35 61, 33 48 Z"
        fill="#FFF5E4"
      />
      {/* Happy eyes & smile */}
      <Path d="M41 42 Q45 37 49 42" fill="none" stroke={COLORS.espresso} strokeWidth={2.5} strokeLinecap="round" />
      <Path d="M61 42 Q65 37 69 42" fill="none" stroke={COLORS.espresso} strokeWidth={2.5} strokeLinecap="round" />
      <Circle cx={55} cy={48} r={2.8} fill={COLORS.espresso} />
      <Path d="M51 52 Q55 57 59 52" fill="none" stroke={COLORS.espresso} strokeWidth={2.2} strokeLinecap="round" />
      {/* Orange Map Pin held in paw */}
      <Path
        d="M35 48 C24 48, 17 56, 17 65 C17 77, 35 92, 35 92 C35 92, 53 77, 53 65 C53 56, 46 48, 35 48 Z"
        fill={COLORS.terracotta}
        stroke={COLORS.espresso}
        strokeWidth={2.6}
      />
      <Circle cx={35} cy={64} r={6} fill="#3D839E" stroke={COLORS.espresso} strokeWidth={2} />
      {/* Paw */}
      <Circle cx={49} cy={72} r={5.5} fill="#FFF5E4" stroke={COLORS.espresso} strokeWidth={2.4} />
    </Svg>
  );
}

export function ShibaJumpSticker({ size = 76 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 90 90">
      <Circle cx={45} cy={47} r={35} fill={COLORS.white} />
      {/* Tail */}
      <Path
        d="M64 56 C76 50, 76 36, 65 38"
        fill="#DF8A3E"
        stroke={COLORS.espresso}
        strokeWidth={2.6}
        strokeLinecap="round"
      />
      {/* Body */}
      <Ellipse
        cx={46}
        cy={58}
        rx={20}
        ry={14}
        fill="#DF8A3E"
        stroke={COLORS.espresso}
        strokeWidth={2.6}
      />
      <Ellipse cx={44} cy={61} rx={12} ry={9} fill="#FFF5E4" />
      {/* Ears & Head */}
      <Path d="M23 32 L25 14 L38 24 Z" fill="#DF8A3E" stroke={COLORS.espresso} strokeWidth={2.6} strokeLinejoin="round" />
      <Path d="M55 30 L57 12 L44 23 Z" fill="#DF8A3E" stroke={COLORS.espresso} strokeWidth={2.6} strokeLinejoin="round" />
      <Ellipse cx={40} cy={38} rx={19} ry={16} fill="#DF8A3E" stroke={COLORS.espresso} strokeWidth={2.6} />
      <Path d="M23 41 C28 34, 37 36, 40 39 C45 36, 54 34, 57 41 C54 51, 46 54, 40 54 C33 54, 25 51, 23 41 Z" fill="#FFF5E4" />
      <Circle cx={33} cy={36} r={2.4} fill={COLORS.espresso} />
      <Circle cx={48} cy={36} r={2.4} fill={COLORS.espresso} />
      <Circle cx={40} cy={42} r={2.3} fill={COLORS.espresso} />
      <Path d="M36 45 Q40 50 44 45" fill="none" stroke={COLORS.espresso} strokeWidth={2.1} strokeLinecap="round" />
    </Svg>
  );
}

export function StreetCartSticker({ size = 76 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 92 92">
      <Rect x={12} y={14} width={68} height={62} rx={18} fill={COLORS.white} />
      {/* Striped Awning */}
      <Path
        d="M20 34 L25 22 L67 22 L72 34 Z"
        fill={COLORS.terracotta}
        stroke={COLORS.espresso}
        strokeWidth={2.5}
        strokeLinejoin="round"
      />
      <Path d="M32 22 L30 34 M46 22 L46 34 M60 22 L62 34" stroke={COLORS.gold} strokeWidth={5} />
      {/* Glass cabinet */}
      <Rect x={24} y={34} width={44} height={15} fill="#E7F3F7" stroke={COLORS.espresso} strokeWidth={2.4} />
      <Circle cx={34} cy={42} r={4} fill={COLORS.gold} />
      <Circle cx={46} cy={42} r={4} fill={COLORS.easyGreen} />
      <Circle cx={58} cy={42} r={4} fill={COLORS.terracotta} />
      {/* Cart base */}
      <Rect x={22} y={49} width={48} height={16} rx={3} fill={COLORS.terracotta} stroke={COLORS.espresso} strokeWidth={2.5} />
      {/* Wheels */}
      <Circle cx={32} cy={69} r={7.5} fill={COLORS.cream} stroke={COLORS.espresso} strokeWidth={2.5} />
      <Circle cx={32} cy={69} r={2.5} fill={COLORS.espresso} />
      <Circle cx={60} cy={69} r={7.5} fill={COLORS.cream} stroke={COLORS.espresso} strokeWidth={2.5} />
      <Circle cx={60} cy={69} r={2.5} fill={COLORS.espresso} />
      {/* Push handle */}
      <Path d="M22 52 L14 48" stroke={COLORS.espresso} strokeWidth={3} strokeLinecap="round" />
    </Svg>
  );
}

export function MotorbikeSticker({ size = 76 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 92 92">
      <Circle cx={46} cy={46} r={36} fill={COLORS.white} />
      {/* Wheels */}
      <Circle cx={28} cy={62} r={10} fill="#3A261A" stroke={COLORS.espresso} strokeWidth={2.5} />
      <Circle cx={28} cy={62} r={4.5} fill={COLORS.cream} />
      <Circle cx={65} cy={62} r={10} fill="#3A261A" stroke={COLORS.espresso} strokeWidth={2.5} />
      <Circle cx={65} cy={62} r={4.5} fill={COLORS.cream} />
      {/* Scooter body */}
      <Path
        d="M22 56 C25 46, 36 44, 42 48 L52 48 L56 34 L63 34 L68 56 Z"
        fill={COLORS.terracotta}
        stroke={COLORS.espresso}
        strokeWidth={2.5}
        strokeLinejoin="round"
      />
      {/* Seat & Handlebar */}
      <Rect x={26} y={42} width={16} height={6} rx={3} fill={COLORS.espresso} />
      <Path d="M55 34 L50 28 M59 34 L64 28" stroke={COLORS.espresso} strokeWidth={2.8} strokeLinecap="round" />
      <Circle cx={66} cy={38} r={4.5} fill={COLORS.gold} stroke={COLORS.espresso} strokeWidth={2} />
      {/* Front basket */}
      <Rect x={64} y={44} width={10} height={8} rx={2} fill="#E6C697" stroke={COLORS.espresso} strokeWidth={2} />
    </Svg>
  );
}

export function SleepingCatSticker({ size = 72 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 90 90">
      <Ellipse cx={45} cy={52} rx={34} ry={24} fill={COLORS.white} />
      <Ellipse cx={46} cy={53} rx={28} ry={17} fill="#E89A4B" stroke={COLORS.espresso} strokeWidth={2.6} />
      <Path d="M24 44 L25 31 L35 39 Z" fill="#E89A4B" stroke={COLORS.espresso} strokeWidth={2.4} strokeLinejoin="round" />
      <Path d="M47 41 L49 30 L39 38 Z" fill="#E89A4B" stroke={COLORS.espresso} strokeWidth={2.4} strokeLinejoin="round" />
      <Circle cx={37} cy={48} r={13} fill="#F4B774" stroke={COLORS.espresso} strokeWidth={2.5} />
      {/* Closed sleeping eyes */}
      <Path d="M30 48 Q33 51 36 48" fill="none" stroke={COLORS.espresso} strokeWidth={2.1} strokeLinecap="round" />
      <Path d="M40 48 Q43 51 46 48" fill="none" stroke={COLORS.espresso} strokeWidth={2.1} strokeLinecap="round" />
      <Path d="M62 58 Q74 56 70 46" fill="none" stroke={COLORS.espresso} strokeWidth={4} strokeLinecap="round" />
    </Svg>
  );
}

export function TierBadgeIcon({ tier, size = 18 }) {
  const colorMap = {
    easy: COLORS.easyGreen,
    street: COLORS.streetTeal,
    food_signature: COLORS.terracotta,
    geo_signature: COLORS.gold,
  };
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: colorMap[tier] || COLORS.terracotta,
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <SparkleIcon size={size * 0.62} color={COLORS.white} />
    </View>
  );
}
