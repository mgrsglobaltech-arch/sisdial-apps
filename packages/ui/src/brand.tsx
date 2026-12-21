import React, { useEffect } from 'react';
import { Image, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { Easing, FadeInDown, useAnimatedStyle, useSharedValue, withDelay, withSpring, withTiming } from 'react-native-reanimated';
import { C, F } from './theme';
import { T } from './primitives';

// eslint-disable-next-line @typescript-eslint/no-require-imports
export const MARK = require('../assets/sisdial-mark.png');
const RATIO = 1296 / 1080;

export function Mark({ size = 40, style }: { size?: number; style?: StyleProp<ViewStyle> }) {
  return <Image source={MARK} style={[{ width: size, height: size * RATIO }, style as object]} resizeMode="contain" />;
}

export function Wordmark({ size = 22, dark, sub }: { size?: number; dark?: boolean; sub?: string }) {
  return (
    <View>
      <T style={{ fontFamily: F.wordmark, fontSize: size, lineHeight: size * 1.15, letterSpacing: 0.5 }}>
        <T style={{ fontFamily: F.wordmark, fontSize: size, color: C.green }}>SIS</T>
        <T style={{ fontFamily: F.wordmark, fontSize: size, color: dark ? '#B9BDC3' : C.grey }}>DIAL</T>
      </T>
      {sub ? <T v="label" c={dark ? C.mutedDark : C.muted} style={{ fontSize: size * 0.34, letterSpacing: 2.5, marginTop: -2 }}>{sub}</T> : null}
    </View>
  );
}

/**
 * Animated logo reveal: the mark's green half slides in from the top-left and the grey half
 * from the bottom-right, meeting at the diagonal; the wordmark letters then rise in.
 */
export function SplitMark({ size = 120, dark = true, sub, onDone }: { size?: number; dark?: boolean; sub?: string; onDone?: () => void }) {
  const a = useSharedValue(0);
  const b = useSharedValue(0);
  const ring = useSharedValue(0);
  useEffect(() => {
    a.value = withSpring(1, { damping: 14, stiffness: 90 });
    b.value = withDelay(120, withSpring(1, { damping: 14, stiffness: 90 }));
    ring.value = withDelay(500, withTiming(1, { duration: 1100, easing: Easing.out(Easing.cubic) }));
    if (onDone) {
      const t = setTimeout(onDone, 2300);
      return () => clearTimeout(t);
    }
  }, []);
  const h = size * RATIO;
  const half = (sv: typeof a, dir: 1 | -1) =>
    useAnimatedStyle(() => ({ opacity: sv.value, transform: [{ translateX: (1 - sv.value) * -dir * 70 }, { translateY: (1 - sv.value) * -dir * 70 }, { rotate: `${(1 - sv.value) * -dir * 25}deg` }] }));
  const sA = half(a, 1);
  const sB = half(b, -1);
  const ringS = useAnimatedStyle(() => ({ opacity: (1 - ring.value) * 0.8, transform: [{ scale: 0.6 + ring.value * 1.6 }] }));
  const word = 'SISDIAL'.split('');
  return (
    <View style={{ alignItems: 'center' }}>
      <View style={{ width: size, height: h, alignItems: 'center', justifyContent: 'center' }}>
        <Animated.View style={[{ position: 'absolute', width: size * 1.4, height: size * 1.4, borderRadius: size, borderWidth: 2, borderColor: C.green }, ringS]} />
        {/* green half: top-left triangle of the bounding box */}
        <Animated.View style={[{ position: 'absolute', width: size, height: h, overflow: 'hidden' }, sA]}>
          <View style={{ position: 'absolute', width: size, height: h, clipPath: 'polygon(0 0, 100% 0, 0 100%)' } as ViewStyle}>
            <Image source={MARK} style={{ width: size, height: h }} resizeMode="contain" />
          </View>
        </Animated.View>
        <Animated.View style={[{ position: 'absolute', width: size, height: h, overflow: 'hidden' }, sB]}>
          <View style={{ position: 'absolute', width: size, height: h, clipPath: 'polygon(100% 0, 100% 100%, 0 100%)' } as ViewStyle}>
            <Image source={MARK} style={{ width: size, height: h }} resizeMode="contain" />
          </View>
        </Animated.View>
      </View>
      <View style={{ flexDirection: 'row', marginTop: size * 0.22 }}>
        {word.map((ch, i) => (
          <Animated.View key={i} entering={FadeInDown.delay(650 + i * 70).springify().damping(13)}>
            <T style={{ fontFamily: F.wordmark, fontSize: size * 0.34, color: i < 3 ? C.green : dark ? '#C3C6CB' : C.grey, letterSpacing: 1 }}>{ch}</T>
          </Animated.View>
        ))}
      </View>
      {sub ? (
        <Animated.View entering={FadeInDown.delay(1250).duration(500)}>
          <T v="label" c={dark ? C.mutedDark : C.muted} style={{ letterSpacing: 4, marginTop: 6 }}>{sub}</T>
        </Animated.View>
      ) : null}
    </View>
  );
}
