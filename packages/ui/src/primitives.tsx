import React, { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, View, type PressableProps, type StyleProp, type TextProps, type TextStyle, type ViewStyle } from 'react-native';
import Animated, {
  Easing, interpolate, interpolateColor, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withSpring, withTiming,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { C, F, R, S, PRODUCT_COLORS, shadow } from './theme';
import type { ProductCode } from '@sisdial/core';

/* ------------------------------- Text ------------------------------- */
type Variant = 'display' | 'h1' | 'h2' | 'h3' | 'title' | 'body' | 'bodyMed' | 'small' | 'label' | 'num' | 'caption';
const V: Record<Variant, TextStyle> = {
  display: { fontFamily: F.display, fontSize: 34, lineHeight: 38, letterSpacing: -1 },
  h1: { fontFamily: F.display, fontSize: 26, lineHeight: 31, letterSpacing: -0.6 },
  h2: { fontFamily: F.heading, fontSize: 20, lineHeight: 25, letterSpacing: -0.3 },
  h3: { fontFamily: F.heading, fontSize: 16.5, lineHeight: 21, letterSpacing: -0.2 },
  title: { fontFamily: F.bodySemi, fontSize: 15, lineHeight: 20 },
  body: { fontFamily: F.body, fontSize: 14.5, lineHeight: 21 },
  bodyMed: { fontFamily: F.bodyMed, fontSize: 14.5, lineHeight: 21 },
  small: { fontFamily: F.body, fontSize: 12.5, lineHeight: 17 },
  label: { fontFamily: F.bodySemi, fontSize: 11, lineHeight: 14, letterSpacing: 1, textTransform: 'uppercase' },
  num: { fontFamily: F.display, fontSize: 18, lineHeight: 22, fontVariant: ['tabular-nums'] },
  caption: { fontFamily: F.bodyMed, fontSize: 11.5, lineHeight: 15 },
};
export function T({ v = 'body', c, style, center, ...p }: TextProps & { v?: Variant; c?: string; center?: boolean }) {
  return <Text {...p} style={[V[v], { color: c ?? C.ink }, center && { textAlign: 'center' }, style]} />;
}

/* ------------------------------- Tap -------------------------------- */
const AP = Animated.createAnimatedComponent(Pressable);
export function Tap({ style, children, scaleTo = 0.96, haptic = true, onPress, disabled, ...p }: PressableProps & { style?: StyleProp<ViewStyle>; scaleTo?: number; haptic?: boolean; children?: React.ReactNode }) {
  const s = useSharedValue(1);
  const a = useAnimatedStyle(() => ({ transform: [{ scale: s.value }] }));
  return (
    <AP
      {...p}
      disabled={disabled}
      onPressIn={(e) => { s.value = withSpring(scaleTo, { damping: 18, stiffness: 420 }); p.onPressIn?.(e); }}
      onPressOut={(e) => { s.value = withSpring(1, { damping: 12, stiffness: 300 }); p.onPressOut?.(e); }}
      onPress={(e) => { if (haptic && Platform.OS !== 'web') Haptics.selectionAsync(); onPress?.(e); }}
      style={[style as ViewStyle, a, Platform.OS === 'web' && ({ cursor: disabled ? 'default' : 'pointer', userSelect: 'none' } as object)]}
    >
      {children}
    </AP>
  );
}

/* ------------------------------ Button ------------------------------ */
type BtnKind = 'primary' | 'dark' | 'ghost' | 'outline' | 'light' | 'danger';
export function Button({ title, kind = 'primary', onPress, icon, iconRight, disabled, small, style, full = true, shine }: {
  title: string; kind?: BtnKind; onPress?: () => void; icon?: React.ReactNode; iconRight?: React.ReactNode; disabled?: boolean; small?: boolean; style?: StyleProp<ViewStyle>; full?: boolean; shine?: boolean;
}) {
  const bg = { primary: C.green, dark: C.ink, ghost: 'transparent', outline: 'transparent', light: C.white, danger: C.red }[kind];
  const fg = { primary: C.ink, dark: C.white, ghost: C.ink, outline: C.ink, light: C.ink, danger: C.white }[kind];
  return (
    <Tap
      onPress={onPress}
      disabled={disabled}
      style={[
        styles.btn,
        { backgroundColor: bg, opacity: disabled ? 0.45 : 1, height: small ? 40 : 54, paddingHorizontal: small ? 16 : 22, alignSelf: full ? 'stretch' : 'flex-start' },
        kind === 'outline' && { borderWidth: 1.5, borderColor: C.ink },
        kind === 'primary' && !disabled && shadow(2, '#4A7A1E'),
        style,
      ]}
    >
      {shine && !disabled ? <Shine /> : null}
      {icon}
      <T v="title" c={fg} style={{ fontSize: small ? 13.5 : 15.5, fontFamily: F.heading }}>{title}</T>
      {iconRight}
    </Tap>
  );
}

/** A sweeping light reflection across a surface. */
export function Shine({ color = 'rgba(255,255,255,0.55)', duration = 2600, width = 60 }: { color?: string; duration?: number; width?: number }) {
  const x = useSharedValue(0);
  useEffect(() => {
    x.value = withRepeat(withSequence(withTiming(1, { duration, easing: Easing.inOut(Easing.cubic) }), withTiming(1, { duration: 900 })), -1, false);
  }, []);
  const a = useAnimatedStyle(() => ({ left: `${interpolate(x.value, [0, 1], [-30, 130])}%` as `${number}%` }));
  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', top: -20, bottom: -20, width, transform: [{ skewX: '-20deg' }], backgroundColor: color, opacity: 0.6 }, a]} />
  );
}

/* ------------------------------- Card ------------------------------- */
export function Card({ children, style, dark, pad = S.lg, onPress }: { children: React.ReactNode; style?: StyleProp<ViewStyle>; dark?: boolean; pad?: number; onPress?: () => void }) {
  const base = [styles.card, { padding: pad, backgroundColor: dark ? C.ink2 : C.card, borderColor: dark ? C.lineDark : C.line }, !dark && shadow(1), style];
  if (onPress) return <Tap scaleTo={0.98} onPress={onPress} style={base}>{children}</Tap>;
  return <View style={base}>{children}</View>;
}

/* ---------------------------- Pill & Badge --------------------------- */
export function Pill({ label, bg = C.greenSoft, fg = C.greenDark, icon, style }: { label: string; bg?: string; fg?: string; icon?: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[{ flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: bg, paddingHorizontal: 9, paddingVertical: 4, borderRadius: R.pill, alignSelf: 'flex-start' }, style]}>
      {icon}
      <T v="caption" c={fg}>{label}</T>
    </View>
  );
}

export function ProductPill({ product, style }: { product: ProductCode; style?: StyleProp<ViewStyle> }) {
  const c = PRODUCT_COLORS[product];
  const name = { shared: 'Shared', solo: 'Solo', static: 'Static Banner', classified: 'Classifieds' }[product];
  return <Pill label={name} bg={c.bg} fg={c.fg} style={style} icon={<View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: c.solid }} />} />;
}

/* ------------------------------ Toggle ------------------------------ */
export function Toggle({ value, onChange, size = 1, dark }: { value: boolean; onChange: (v: boolean) => void; size?: number; dark?: boolean }) {
  const p = useSharedValue(value ? 1 : 0);
  useEffect(() => { p.value = withSpring(value ? 1 : 0, { damping: 15, stiffness: 260 }); }, [value]);
  const track = useAnimatedStyle(() => ({ backgroundColor: interpolateColor(p.value, [0, 1], [dark ? '#3A3F47' : '#D9D6CB', C.green]) }));
  const knob = useAnimatedStyle(() => ({ transform: [{ translateX: p.value * 20 * size }, { scale: 1 + Math.sin(p.value * Math.PI) * 0.15 }] }));
  return (
    <Tap onPress={() => onChange(!value)} scaleTo={0.92}>
      <Animated.View style={[{ width: 46 * size, height: 26 * size, borderRadius: 13 * size, padding: 3 * size, justifyContent: 'center' }, track]}>
        <Animated.View style={[{ width: 20 * size, height: 20 * size, borderRadius: 10 * size, backgroundColor: C.white }, shadow(1), knob]} />
      </Animated.View>
    </Tap>
  );
}

/* --------------------------- Segmented tabs -------------------------- */
export function Segmented<T extends string>({ options, value, onChange, dark }: { options: { key: T; label: string }[]; value: T; onChange: (k: T) => void; dark?: boolean }) {
  const [w, setW] = useState(0);
  const idx = Math.max(0, options.findIndex((o) => o.key === value));
  const x = useSharedValue(0);
  const seg = w / options.length;
  useEffect(() => { x.value = withSpring(idx * seg, { damping: 18, stiffness: 220 }); }, [idx, seg]);
  const a = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  return (
    <View onLayout={(e) => setW(e.nativeEvent.layout.width - 8)} style={{ flexDirection: 'row', backgroundColor: dark ? C.ink3 : '#ECEAE2', borderRadius: R.pill, padding: 4 }}>
      {w > 0 && <Animated.View style={[{ position: 'absolute', top: 4, left: 4, bottom: 4, width: seg, borderRadius: R.pill, backgroundColor: dark ? C.green : C.white }, shadow(1), a]} />}
      {options.map((o) => (
        <Tap key={o.key} onPress={() => onChange(o.key)} style={{ flex: 1, paddingVertical: 9, alignItems: 'center' }} scaleTo={0.94}>
          <T v="title" c={o.key === value ? C.ink : dark ? C.mutedDark : C.muted} style={{ fontSize: 13.5 }}>{o.label}</T>
        </Tap>
      ))}
    </View>
  );
}

/* --------------------------- Animated number ------------------------- */
export function CountUp({ to, format = (n: number) => String(Math.round(n)), duration = 1200, style, v = 'num', c }: { to: number; format?: (n: number) => string; duration?: number; style?: StyleProp<TextStyle>; v?: Variant; c?: string }) {
  const [n, setN] = useState(0);
  const from = useRef(0);
  useEffect(() => {
    let raf = 0;
    const start = Date.now();
    const f0 = from.current;
    const tick = () => {
      const t = Math.min(1, (Date.now() - start) / duration);
      const e = 1 - Math.pow(1 - t, 4);
      setN(f0 + (to - f0) * e);
      if (t < 1) raf = requestAnimationFrame(tick);
      else from.current = to;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to]);
  return <T v={v} c={c} style={style}>{format(n)}</T>;
}

/* ------------------------------ Input ------------------------------- */
export function Field({ label, value, onChangeText, placeholder, prefix, keyboardType, maxLength, style, multiline, right }: {
  label?: string; value: string; onChangeText: (t: string) => void; placeholder?: string; prefix?: string; keyboardType?: 'default' | 'phone-pad' | 'number-pad' | 'email-address'; maxLength?: number; style?: StyleProp<ViewStyle>; multiline?: boolean; right?: React.ReactNode;
}) {
  const [focus, setFocus] = useState(false);
  const f = useSharedValue(0);
  useEffect(() => { f.value = withTiming(focus ? 1 : 0, { duration: 180 }); }, [focus]);
  const a = useAnimatedStyle(() => ({ borderColor: interpolateColor(f.value, [0, 1], [C.line, C.green]), backgroundColor: interpolateColor(f.value, [0, 1], [C.card, '#FBFDF7']) }));
  return (
    <View style={style}>
      {label ? <T v="caption" c={C.muted} style={{ marginBottom: 6 }}>{label}</T> : null}
      <Animated.View style={[{ flexDirection: 'row', alignItems: multiline ? 'flex-start' : 'center', borderWidth: 1.5, borderRadius: R.md, paddingHorizontal: 14, minHeight: 52 }, a]}>
        {prefix ? <T v="bodyMed" c={C.muted} style={{ marginRight: 8 }}>{prefix}</T> : null}
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#A3A39A"
          keyboardType={keyboardType}
          maxLength={maxLength}
          multiline={multiline}
          onFocus={() => setFocus(true)}
          onBlur={() => setFocus(false)}
          style={[{ flex: 1, fontFamily: F.bodyMed, fontSize: 15.5, color: C.ink, paddingVertical: 14, minHeight: multiline ? 90 : undefined, textAlignVertical: multiline ? 'top' : 'center' }, Platform.OS === 'web' && ({ outlineStyle: 'none' } as object)]}
        />
        {right}
      </Animated.View>
    </View>
  );
}

/* ---------------------------- Pulse dot ----------------------------- */
export function PulseDot({ color = C.green, size = 8 }: { color?: string; size?: number }) {
  const p = useSharedValue(0);
  useEffect(() => { p.value = withRepeat(withTiming(1, { duration: 1400, easing: Easing.out(Easing.quad) }), -1, false); }, []);
  const ring = useAnimatedStyle(() => ({ opacity: 1 - p.value, transform: [{ scale: 1 + p.value * 2.2 }] }));
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View style={[{ position: 'absolute', width: size, height: size, borderRadius: size, backgroundColor: color }, ring]} />
      <View style={{ width: size, height: size, borderRadius: size, backgroundColor: color }} />
    </View>
  );
}

/* ----------------------------- Skeleton ----------------------------- */
export function Divider({ dark, style }: { dark?: boolean; style?: StyleProp<ViewStyle> }) {
  return <View style={[{ height: StyleSheet.hairlineWidth * 2, backgroundColor: dark ? C.lineDark : C.line }, style]} />;
}

export function Row({ children, style, gap = 8, between }: { children: React.ReactNode; style?: StyleProp<ViewStyle>; gap?: number; between?: boolean }) {
  return <View style={[{ flexDirection: 'row', alignItems: 'center', gap }, between && { justifyContent: 'space-between' }, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  btn: { borderRadius: R.pill, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, overflow: 'hidden' },
  card: { borderRadius: R.lg, borderWidth: 1 },
});
