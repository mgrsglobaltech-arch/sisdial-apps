import React, { useEffect, useState } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  Easing, FadeIn, FadeOut, interpolate, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withTiming, type SharedValue,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle, Defs, Path, Polygon, Rect, Stop, LinearGradient as SvgLG, RadialGradient, G } from 'react-native-svg';
import { C, F } from './theme';
import { T } from './primitives';

const W = 320;
const H = 200;

function Wheel({ x, spin }: { x: number; spin: SharedValue<number> }) {
  const a = useAnimatedStyle(() => ({ transform: [{ rotate: `${spin.value * 360}deg` }] }));
  return (
    <Animated.View style={[{ position: 'absolute', left: x - 15, top: 146, width: 30, height: 30 }, a]}>
      <Svg width={30} height={30} viewBox="0 0 30 30">
        <Circle cx={15} cy={15} r={14} fill="#111316" />
        <Circle cx={15} cy={15} r={8.5} fill="#3A3F47" />
        <Path d="M15 7.5 L15 22.5 M7.5 15 L22.5 15 M9.7 9.7 L20.3 20.3 M20.3 9.7 L9.7 20.3" stroke="#9AA0A8" strokeWidth={1.6} />
        <Circle cx={15} cy={15} r={2.6} fill={C.green} />
      </Svg>
    </Animated.View>
  );
}

function Fan({ cx, cy, size, spin, night, hue }: { cx: number; cy: number; size: number; spin: SharedValue<number>; night: SharedValue<number>; hue: string }) {
  const rot = useAnimatedStyle(() => ({ transform: [{ rotate: `${spin.value * 360 * 6}deg` }], opacity: night.value }));
  const glowS = useAnimatedStyle(() => ({ opacity: night.value * 0.9, transform: [{ scale: 0.9 + night.value * 0.25 }] }));
  return (
    <>
      <Animated.View style={[{ position: 'absolute', left: cx - size, top: cy - size, width: size * 2, height: size * 2, borderRadius: size, backgroundColor: hue, opacity: 0.22 }, glowS]} />
      <Animated.View style={[{ position: 'absolute', left: cx - size / 2, top: cy - size / 2, width: size, height: size }, rot]}>
        <Svg width={size} height={size} viewBox="0 0 40 40">
          <Defs>
            <RadialGradient id={`g${cx}`} cx="50%" cy="50%" r="50%">
              <Stop offset="0" stopColor="#FFFFFF" stopOpacity="0.95" />
              <Stop offset="0.35" stopColor={hue} stopOpacity="0.9" />
              <Stop offset="1" stopColor={hue} stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Circle cx={20} cy={20} r={19} fill={`url(#g${cx})`} opacity={0.35} />
          <Path d="M20 20 L20 1.5 M20 20 L36 29 M20 20 L4 29" stroke={hue} strokeWidth={3.2} strokeLinecap="round" opacity={0.95} />
          <Path d="M20 20 L20 6 M20 20 L32 27 M20 20 L8 27" stroke="#FFFFFF" strokeWidth={1.1} strokeLinecap="round" opacity={0.9} />
          <Circle cx={20} cy={20} r={3} fill="#FFFFFF" />
        </Svg>
      </Animated.View>
    </>
  );
}

const ADS = ['GRAND SALE 50%', 'NEW CAFÉ OPEN', 'PLOTS @ ₹9L', 'GOLD FEST', 'GYM ₹999/mo'];

/**
 * Signature illustration: a Sisdial vehicle. By day it carries a static banner; at dusk the
 * banner lifts away and the holographic LED fans light up with rotating ads.
 */
export function LEDVehicle({ width = 320, mode = 'cycle', banner = 'YOUR BRAND HERE', ads = ADS, style, driving = true }: {
  width?: number; mode?: 'day' | 'night' | 'cycle'; banner?: string; ads?: string[]; style?: StyleProp<ViewStyle>; driving?: boolean;
}) {
  const scale = width / W;
  const night = useSharedValue(mode === 'night' ? 1 : 0);
  const spin = useSharedValue(0);
  const road = useSharedValue(0);
  const bob = useSharedValue(0);
  const [ad, setAd] = useState(0);

  useEffect(() => {
    spin.value = withRepeat(withTiming(1, { duration: 900, easing: Easing.linear }), -1, false);
    road.value = driving ? withRepeat(withTiming(1, { duration: 700, easing: Easing.linear }), -1, false) : 0;
    bob.value = withRepeat(withSequence(withTiming(1, { duration: 260 }), withTiming(0, { duration: 260 })), -1, true);
    if (mode === 'cycle') {
      night.value = withRepeat(
        withSequence(withDelay(2600, withTiming(1, { duration: 1300, easing: Easing.inOut(Easing.cubic) })), withDelay(4800, withTiming(0, { duration: 1300, easing: Easing.inOut(Easing.cubic) }))),
        -1, false,
      );
    } else night.value = withTiming(mode === 'night' ? 1 : 0, { duration: 900 });
    const t = setInterval(() => setAd((a) => (a + 1) % ads.length), 1600);
    return () => clearInterval(t);
  }, [mode, driving]);

  const nightSky = useAnimatedStyle(() => ({ opacity: night.value }));
  const stars = useAnimatedStyle(() => ({ opacity: interpolate(night.value, [0.5, 1], [0, 1], 'clamp') }));
  const sun = useAnimatedStyle(() => ({ opacity: 1 - night.value, transform: [{ translateY: night.value * 40 }] }));
  const moon = useAnimatedStyle(() => ({ opacity: night.value, transform: [{ translateY: (1 - night.value) * 30 }] }));
  const bannerS = useAnimatedStyle(() => ({ transform: [{ translateY: -night.value * 92 }, { rotate: `${-night.value * 6}deg` }], opacity: interpolate(night.value, [0, 0.7], [1, 0], 'clamp') }));
  const screen = useAnimatedStyle(() => ({ opacity: night.value }));
  const beam = useAnimatedStyle(() => ({ opacity: night.value * 0.85 }));
  const dash = useAnimatedStyle(() => ({ transform: [{ translateX: -road.value * 40 }] }));
  const skyline = useAnimatedStyle(() => ({ transform: [{ translateX: -road.value * 6 }] }));
  const body = useAnimatedStyle(() => ({ transform: [{ translateY: driving ? bob.value * 0.8 : 0 }] }));
  const windows = useAnimatedStyle(() => ({ opacity: night.value }));

  return (
    <View style={[{ width, height: H * scale, overflow: 'hidden', borderRadius: 22 * scale }, style]}>
      <View style={{ width: W, height: H, transform: [{ translateX: -(W - W * scale) / 2 }, { translateY: -(H - H * scale) / 2 }, { scale }] }}>
        {/* sky */}
        <LinearGradient colors={['#BFE0F2', '#EAF3E2']} style={{ position: 'absolute', inset: 0 } as ViewStyle} />
        <Animated.View style={[{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }, nightSky]}>
          <LinearGradient colors={['#07090C', '#141A24', '#1E2A22']} style={{ flex: 1 }} />
        </Animated.View>
        <Animated.View style={[{ position: 'absolute', inset: 0 } as ViewStyle, stars]}>
          <Svg width={W} height={H}>
            {[[30, 20], [70, 38], [120, 14], [160, 44], [210, 22], [250, 50], [290, 30], [96, 60], [186, 66], [12, 54]].map(([x, y], i) => (
              <Circle key={i} cx={x} cy={y} r={i % 3 === 0 ? 1.4 : 0.9} fill="#FFFFFF" opacity={0.85} />
            ))}
          </Svg>
        </Animated.View>
        <Animated.View style={[{ position: 'absolute', right: 34, top: 18, width: 34, height: 34, borderRadius: 17, backgroundColor: '#FFD76A' }, sun]} />
        <Animated.View style={[{ position: 'absolute', right: 40, top: 20, width: 24, height: 24, borderRadius: 12, backgroundColor: '#EDEFF2', boxShadow: '0 0 18px #ffffff66' } as ViewStyle, moon]} />

        {/* skyline */}
        <Animated.View style={[{ position: 'absolute', left: 0, top: 70, width: W + 20 }, skyline]}>
          <Svg width={W + 20} height={100}>
            <Path d="M0 100 V58 H22 V40 H40 V62 H58 V30 H72 V22 H86 V48 H104 V64 H120 V36 H140 V54 H158 V26 H170 V18 H182 V50 H200 V60 H222 V34 H240 V46 H262 V28 H280 V56 H300 V40 H340 V100 Z" fill="#8FA2AE" opacity={0.45} />
          </Svg>
          <Animated.View style={[{ position: 'absolute', inset: 0 } as ViewStyle, windows]}>
            <Svg width={W + 20} height={100}>
              {[[64, 36], [76, 30], [128, 44], [162, 34], [174, 26], [228, 42], [266, 36], [30, 50], [306, 48], [90, 56]].map(([x, y], i) => (
                <Rect key={i} x={x} y={y} width={3} height={4} fill="#FFD76A" opacity={0.9} />
              ))}
            </Svg>
          </Animated.View>
        </Animated.View>

        {/* road */}
        <View style={{ position: 'absolute', left: 0, right: 0, top: 160, bottom: 0, backgroundColor: '#24272D' }} />
        <Animated.View style={[{ position: 'absolute', top: 183, left: 0, flexDirection: 'row', gap: 20 }, dash]}>
          {Array.from({ length: 12 }).map((_, i) => <View key={i} style={{ width: 20, height: 3, borderRadius: 2, backgroundColor: '#E9E6DA', opacity: 0.7 }} />)}
        </Animated.View>

        {/* headlight beam */}
        <Animated.View style={[{ position: 'absolute', left: 262, top: 118 }, beam]}>
          <Svg width={80} height={60}>
            <Defs>
              <SvgLG id="beam" x1="0" y1="0" x2="1" y2="0">
                <Stop offset="0" stopColor="#FFF4C2" stopOpacity="0.9" />
                <Stop offset="1" stopColor="#FFF4C2" stopOpacity="0" />
              </SvgLG>
            </Defs>
            <Polygon points="0,14 80,0 80,58 0,22" fill="url(#beam)" />
          </Svg>
        </Animated.View>

        {/* vehicle */}
        <Animated.View style={[{ position: 'absolute', left: 0, top: 0, width: W, height: H }, body]}>
          <Svg width={W} height={H} style={{ position: 'absolute' }}>
            <Defs>
              <SvgLG id="cab" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor="#FFFFFF" />
                <Stop offset="1" stopColor="#DAD7CC" />
              </SvgLG>
            </Defs>
            {/* chassis */}
            <Rect x={44} y={146} width={222} height={9} rx={3} fill="#2E3238" />
            {/* display box */}
            <Rect x={46} y={56} width={150} height={92} rx={8} fill="#16181C" />
            <Rect x={46} y={56} width={150} height={7} rx={3} fill={C.green} />
            {/* cab */}
            <Path d="M200 150 V98 Q200 90 208 90 H236 Q246 90 252 100 L266 124 Q268 128 268 134 V150 Z" fill="url(#cab)" />
            <Path d="M210 98 H235 Q241 98 245 104 L255 122 H210 Z" fill="#2A3B4A" opacity={0.9} />
            <Rect x={200} y={134} width={68} height={6} fill={C.green} />
            <Rect x={262} y={128} width={7} height={6} rx={2} fill="#FFE9A0" />
          </Svg>
          {/* day banner */}
          <Animated.View style={[{ position: 'absolute', left: 54, top: 66, width: 134, height: 76, borderRadius: 4, backgroundColor: C.paper, overflow: 'hidden', padding: 8, justifyContent: 'center' }, bannerS]}>
            <View style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 10, backgroundColor: C.green }} />
            <T v="label" c={C.greenDark} style={{ fontSize: 8, letterSpacing: 1.4, marginLeft: 8 }}>Static banner · day</T>
            <T c={C.ink} style={{ fontFamily: F.display, fontSize: 15, lineHeight: 17, marginLeft: 8, marginTop: 2 }}>{banner}</T>
          </Animated.View>
          {/* night LED fans */}
          <Animated.View style={[{ position: 'absolute', left: 54, top: 66, width: 134, height: 76, borderRadius: 4, overflow: 'hidden', backgroundColor: '#050607' }, screen]} />
          <Fan cx={78} cy={100} size={34} spin={spin} night={night} hue={C.green} />
          <Fan cx={121} cy={100} size={34} spin={spin} night={night} hue="#7FD3FF" />
          <Fan cx={164} cy={100} size={34} spin={spin} night={night} hue="#FF8BD0" />
          <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: 54, top: 70, width: 134, alignItems: 'center' }, screen]}>
            <Animated.View key={ad} entering={FadeIn.duration(350)} exiting={FadeOut.duration(250)}>
              <T style={{ fontFamily: F.display, fontSize: 10.5, color: '#FFFFFF', letterSpacing: 1.2, textShadowColor: C.green, textShadowRadius: 8 }}>{ads[ad]}</T>
            </Animated.View>
          </Animated.View>
          <Wheel x={84} spin={spin} />
          <Wheel x={236} spin={spin} />
        </Animated.View>
      </View>
    </View>
  );
}
