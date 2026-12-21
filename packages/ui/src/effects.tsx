import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { PanResponder, Pressable, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  Easing, FadeIn, FadeInUp, FadeOut, FadeOutUp, runOnJS, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withSpring, withTiming, type SharedValue,
} from 'react-native-reanimated';
import Svg, { Circle, Defs, Pattern, Rect } from 'react-native-svg';
import { AlertCircle, CheckCircle2 } from 'lucide-react-native';
import { C, F, R, shadow } from './theme';
import { T } from './primitives';
import { useInsets } from './layout';

/* ----------------------------- Dot grid ----------------------------- */
export function DotGrid({ color = '#FFFFFF', opacity = 0.06, gap = 14, style }: { color?: string; opacity?: number; gap?: number; style?: StyleProp<ViewStyle> }) {
  const id = `dots${gap}${color.replace('#', '')}`;
  return (
    <View pointerEvents="none" style={[{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }, style]}>
      <Svg width="100%" height="100%">
        <Defs>
          <Pattern id={id} width={gap} height={gap} patternUnits="userSpaceOnUse">
            <Circle cx={gap / 2} cy={gap / 2} r={1.1} fill={color} opacity={opacity} />
          </Pattern>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${id})`} />
      </Svg>
    </View>
  );
}

/* ------------------------------ Marquee ----------------------------- */
export function Marquee({ items, speed = 40, color = C.green, style }: { items: string[]; speed?: number; color?: string; style?: StyleProp<ViewStyle> }) {
  const [w, setW] = useState(0);
  const x = useSharedValue(0);
  useEffect(() => {
    if (!w) return;
    x.value = 0;
    x.value = withRepeat(withTiming(-w, { duration: (w / speed) * 1000, easing: Easing.linear }), -1, false);
  }, [w]);
  const a = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  const row = (onLayout?: (e: { nativeEvent: { layout: { width: number } } }) => void) => (
    <View onLayout={onLayout} style={{ flexDirection: 'row' }}>
      {items.map((t, i) => (
        <View key={i} style={{ flexDirection: 'row', alignItems: 'center' }}>
          <T style={{ fontFamily: F.display, fontSize: 12.5, letterSpacing: 2, color, textShadowColor: color, textShadowRadius: 6 }}>{t.toUpperCase()}</T>
          <View style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: color, marginHorizontal: 14, opacity: 0.7 }} />
        </View>
      ))}
    </View>
  );
  return (
    <View style={[{ overflow: 'hidden' }, style]}>
      <Animated.View style={[{ flexDirection: 'row' }, a]}>
        {row((e) => setW(e.nativeEvent.layout.width))}
        {row()}
        {row()}
      </Animated.View>
    </View>
  );
}

/* ------------------------------ Confetti ---------------------------- */
const COLORS = [C.green, '#FFD76A', '#7FD3FF', '#FF8BD0', '#FFFFFF', C.greenDark];
function Piece({ p, i }: { p: SharedValue<number>; i: number }) {
  const seed = (n: number) => { const x = Math.sin(i * 999 + n * 77) * 10000; return x - Math.floor(x); };
  const ang = seed(1) * Math.PI * 2;
  const vel = 120 + seed(2) * 220;
  const spin = (seed(3) - 0.5) * 1080;
  const w = 6 + seed(4) * 6;
  const color = COLORS[i % COLORS.length];
  const a = useAnimatedStyle(() => {
    const t = p.value;
    return {
      opacity: t < 0.8 ? 1 : (1 - t) * 5,
      transform: [
        { translateX: Math.cos(ang) * vel * t },
        { translateY: Math.sin(ang) * vel * t * 0.9 + 420 * t * t - 60 * t },
        { rotate: `${spin * t}deg` },
      ],
    };
  });
  return <Animated.View style={[{ position: 'absolute', width: w, height: w * (seed(5) > 0.5 ? 0.45 : 1), borderRadius: seed(6) > 0.6 ? w : 1.5, backgroundColor: color }, a]} />;
}
export function Confetti({ count = 46, run = true, style }: { count?: number; run?: boolean; style?: StyleProp<ViewStyle> }) {
  const p = useSharedValue(0);
  useEffect(() => { if (run) { p.value = 0; p.value = withTiming(1, { duration: 2200, easing: Easing.out(Easing.quad) }); } }, [run]);
  return (
    <View pointerEvents="none" style={[{ position: 'absolute', left: '50%', top: '38%' }, style]}>
      {Array.from({ length: count }).map((_, i) => <Piece key={i} p={p} i={i} />)}
    </View>
  );
}

/* ---------------------------- Progress ring ------------------------- */
export function Ring({ progress, size = 64, stroke = 6, color = C.green, track = '#E4E1D6', children }: { progress: number; size?: number; stroke?: number; color?: string; track?: string; children?: React.ReactNode }) {
  const [p, setP] = useState(0);
  const cur = useRef(0);
  useEffect(() => {
    let raf = 0;
    const from = cur.current;
    const start = Date.now();
    const tick = () => {
      const t = Math.min(1, (Date.now() - start) / 700);
      const v = from + (progress - from) * (1 - Math.pow(1 - t, 3));
      cur.current = v;
      setP(v);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [progress]);
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={track} strokeWidth={stroke} fill="none" />
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth={stroke} fill="none" strokeLinecap="round" strokeDasharray={`${circ}`} strokeDashoffset={circ * (1 - Math.max(0, Math.min(1, p)))} />
      </Svg>
      {children}
    </View>
  );
}

/* -------------------------- Animated checkmark ---------------------- */
export function SuccessBurst({ size = 120 }: { size?: number }) {
  const s = useSharedValue(0);
  const r1 = useSharedValue(0);
  useEffect(() => {
    s.value = withDelay(100, withSpring(1, { damping: 9, stiffness: 140 }));
    r1.value = withRepeat(withTiming(1, { duration: 1800, easing: Easing.out(Easing.quad) }), -1, false);
  }, []);
  const a = useAnimatedStyle(() => ({ transform: [{ scale: s.value }, { rotate: `${(1 - s.value) * -90}deg` }] }));
  const ring = useAnimatedStyle(() => ({ opacity: 1 - r1.value, transform: [{ scale: 1 + r1.value * 0.8 }] }));
  return (
    <View style={{ width: size * 1.8, height: size * 1.8, alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View style={[{ position: 'absolute', width: size, height: size, borderRadius: size, borderWidth: 3, borderColor: C.green }, ring]} />
      <Animated.View style={[{ width: size, height: size, borderRadius: size, backgroundColor: C.green, alignItems: 'center', justifyContent: 'center' }, shadow(3, '#4A7A1E'), a]}>
        <CheckCircle2 size={size * 0.55} color={C.ink} strokeWidth={2.4} />
      </Animated.View>
    </View>
  );
}

/* ------------------------------- Sheet ------------------------------ */
// Open sheets hide the floating tab bar so their buttons are never covered.
let openSheets = 0;
const sheetListeners = new Set<(n: number) => void>();
function bumpSheets(d: number) { openSheets = Math.max(0, openSheets + d); sheetListeners.forEach((f) => f(openSheets)); }
export function useSheetOpen() {
  const [n, setN] = useState(openSheets);
  useEffect(() => { sheetListeners.add(setN); return () => { sheetListeners.delete(setN); }; }, []);
  return n > 0;
}

export function Sheet({ visible, onClose, children, dark, maxHeight = '82%' }: { visible: boolean; onClose: () => void; children: React.ReactNode; dark?: boolean; maxHeight?: `${number}%` | number }) {
  const [mounted, setMounted] = useState(visible);
  const y = useSharedValue(1);
  const drag = useSharedValue(0);
  const ins = useInsets();
  useEffect(() => {
    if (visible) {
      bumpSheets(1);
      setMounted(true);
      y.value = withSpring(0, { damping: 20, stiffness: 190, mass: 0.9 });
      drag.value = 0;
      return () => bumpSheets(-1);
    }
    if (mounted) y.value = withTiming(1, { duration: 240, easing: Easing.in(Easing.cubic) }, (f) => { if (f) runOnJS(setMounted)(false); });
  }, [visible]);
  const pan = useRef(PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) => g.dy > 6,
    onPanResponderMove: (_, g) => { drag.value = Math.max(0, g.dy); },
    onPanResponderRelease: (_, g) => { if (g.dy > 110 || g.vy > 0.8) onClose(); else drag.value = withSpring(0); },
  })).current;
  const back = useAnimatedStyle(() => ({ opacity: (1 - y.value) * 0.55 }));
  const panel = useAnimatedStyle(() => ({ transform: [{ translateY: `${y.value * 100}%` as `${number}%` }, { translateY: drag.value }] as never }));
  if (!mounted) return null;
  return (
    <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, justifyContent: 'flex-end', zIndex: 50 }}>
      <Animated.View style={[{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: '#000' }, back]}>
        <Pressable style={{ flex: 1 }} onPress={onClose} />
      </Animated.View>
      <Animated.View style={[{ maxHeight, backgroundColor: dark ? C.ink2 : C.paper, borderTopLeftRadius: R.xl, borderTopRightRadius: R.xl, paddingBottom: ins.bottom + 12, overflow: 'hidden' }, shadow(3), panel]}>
        <View {...pan.panHandlers} style={{ alignItems: 'center', paddingTop: 10, paddingBottom: 6 }}>
          <View style={{ width: 42, height: 5, borderRadius: 3, backgroundColor: dark ? '#454A52' : '#D3D0C4' }} />
        </View>
        {children}
      </Animated.View>
    </View>
  );
}

/* ------------------------------- Toast ------------------------------ */
type ToastT = { id: number; text: string; icon?: React.ReactNode };
const ToastCtx = createContext<(text: string, icon?: React.ReactNode | 'warn') => void>(() => {});
export const useToast = () => useContext(ToastCtx);
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [list, setList] = useState<ToastT[]>([]);
  const ins = useInsets();
  const show = useCallback((text: string, icon?: React.ReactNode | 'warn') => {
    const id = Date.now() + Math.random();
    const ic = icon === 'warn' ? <AlertCircle size={18} color="#FFB4B4" /> : icon;
    setList((l) => [...l.filter((t) => t.text !== text).slice(-1), { id, text, icon: ic }]);
    setTimeout(() => setList((l) => l.filter((t) => t.id !== id)), 2600);
  }, []);
  return (
    <ToastCtx.Provider value={show}>
      {children}
      <View pointerEvents="none" style={{ position: 'absolute', top: ins.top + 8, left: 16, right: 16, alignItems: 'center', zIndex: 100, gap: 8 }}>
        {list.map((t) => (
          <Animated.View key={t.id} entering={FadeInUp.springify().damping(15)} exiting={FadeOutUp.duration(200)} style={[{ flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: C.ink, paddingHorizontal: 16, paddingVertical: 12, borderRadius: R.pill, maxWidth: 360 }, shadow(3)]}>
            {t.icon ?? <CheckCircle2 size={18} color={C.green} />}
            <T v="bodyMed" c={C.white} style={{ fontSize: 13.5 }}>{t.text}</T>
          </Animated.View>
        ))}
      </View>
    </ToastCtx.Provider>
  );
}

export { FadeIn, FadeOut };
