import React, { useRef, useState } from 'react';
import { View, type LayoutChangeEvent } from 'react-native';
import { router } from 'expo-router';
import Animated, { FadeInDown, interpolate, runOnJS, useAnimatedReaction, useAnimatedScrollHandler, useAnimatedStyle, useSharedValue, type SharedValue } from 'react-native-reanimated';
import { Wallet } from 'lucide-react-native';
import { Button, C, DotGrid, F, LEDVehicle, Marquee, PulseDot, R, T, Tap, useInsets, useStatusBarDark, Wordmark, shadow, Mark } from '@sisdial/ui';

const SLIDES = [
  { k: 'day', title: 'Banner by day.\nLED by night.', body: 'Sisdial vehicles carry your static banner in the daytime and light up with holographic LED ads every evening.' },
  { k: 'map', title: 'Pick vehicles\nright on the map', body: 'See every Sisdial vehicle in Andhra Pradesh and Telangana. Tap a pin to see its areas and free dates.' },
  { k: 'proof', title: 'Proof every evening.\nOne wallet.', body: 'Your driver records a GPS-stamped video of your ad daily. Credits and refunds stay safe in your wallet.' },
];

function MapArt() {
  const pins = [[0.28, 0.32, 'Hyderabad'], [0.72, 0.22, 'Vizag'], [0.5, 0.62, 'Kodad'], [0.38, 0.84, 'Tirupati']] as const;
  return (
    <View style={{ width: 280, height: 220, borderRadius: 26, backgroundColor: '#11151A', overflow: 'hidden', borderWidth: 1, borderColor: C.lineDark }}>
      <DotGrid opacity={0.12} gap={12} />
      <View style={{ position: 'absolute', left: -20, top: 110, width: 340, height: 3, backgroundColor: '#4E6A2E', opacity: 0.7, transform: [{ rotate: '-18deg' }] }} />
      <View style={{ position: 'absolute', left: 60, top: -10, width: 3, height: 260, backgroundColor: '#2E3540', transform: [{ rotate: '24deg' }] }} />
      {pins.map(([x, y, n], i) => (
        <Animated.View key={n} entering={FadeInDown.delay(300 + i * 160).springify().damping(10)} style={{ position: 'absolute', left: x * 280 - 40, top: y * 220 - 34, width: 80, alignItems: 'center' }}>
          <View style={{ backgroundColor: i === 1 ? C.green : C.ink, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 4, borderWidth: 1, borderColor: i === 1 ? C.green : C.lineDark, marginBottom: 6 }}>
            <T v="caption" c={i === 1 ? C.ink : C.white}>{i === 1 ? '✓ ' : ''}{n}</T>
          </View>
          <PulseDot size={12} />
        </Animated.View>
      ))}
    </View>
  );
}

function ProofArt() {
  return (
    <View style={{ width: 280, alignItems: 'center' }}>
      <View style={[{ width: 260, borderRadius: 24, overflow: 'hidden', backgroundColor: '#000', borderWidth: 1, borderColor: C.lineDark }, shadow(3, '#000')]}>
        <LEDVehicle width={260} mode="night" />
        <View style={{ position: 'absolute', left: 10, top: 10, flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(0,0,0,.55)', borderRadius: 99, paddingHorizontal: 8, paddingVertical: 3 }}>
          <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: '#FF4D4D' }} />
          <T v="caption" c="#fff">REC 00:24</T>
        </View>
        <View style={{ position: 'absolute', left: 10, bottom: 10 }}>
          <T style={{ fontFamily: F.bodySemi, fontSize: 10, color: '#fff' }}>21 Dec · 7:42 pm · 17.7120 N, 83.2995 E</T>
          <T style={{ fontFamily: F.bodySemi, fontSize: 10, color: C.green }}>SD-VSP-01 · Dwaraka Nagar</T>
        </View>
      </View>
      <Animated.View entering={FadeInDown.delay(400).springify()} style={[{ marginTop: -18, flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: C.white, borderRadius: R.lg, paddingHorizontal: 14, paddingVertical: 10 }, shadow(3)]}>
        <View style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: C.greenSoft, alignItems: 'center', justifyContent: 'center' }}><Wallet size={18} color={C.greenDark} /></View>
        <View>
          <T v="caption" c={C.muted}>Wallet balance</T>
          <T v="num">₹3,800</T>
        </View>
      </Animated.View>
    </View>
  );
}

function Slide({ i, x, w }: { i: number; x: SharedValue<number>; w: number }) {
  const s = SLIDES[i];
  const art = useAnimatedStyle(() => {
    const p = (x.value - i * w) / w;
    return { transform: [{ translateX: p * w * 0.45 }, { scale: interpolate(Math.abs(p), [0, 1], [1, 0.8]) }], opacity: interpolate(Math.abs(p), [0, 0.8], [1, 0]) };
  });
  const text = useAnimatedStyle(() => {
    const p = (x.value - i * w) / w;
    return { transform: [{ translateX: p * w * -0.2 }], opacity: interpolate(Math.abs(p), [0, 0.6], [1, 0]) };
  });
  return (
    <View style={{ width: w, flex: 1, paddingHorizontal: 26 }}>
      <Animated.View style={[{ flex: 1, alignItems: 'center', justifyContent: 'center' }, art]}>
        {s.k === 'day' ? <LEDVehicle width={Math.min(320, w - 40)} mode="cycle" banner="GREEN LEAF CAFÉ" /> : s.k === 'map' ? <MapArt /> : <ProofArt />}
      </Animated.View>
      <Animated.View style={[{ paddingBottom: 18 }, text]}>
        <T style={{ fontFamily: F.display, fontSize: 31, lineHeight: 35, letterSpacing: -1, color: C.white }}>{s.title}</T>
        <T v="body" c={C.mutedDark} style={{ marginTop: 12, fontSize: 15, lineHeight: 22 }}>{s.body}</T>
      </Animated.View>
    </View>
  );
}

function Dot({ i, x, w }: { i: number; x: SharedValue<number>; w: number }) {
  const a = useAnimatedStyle(() => {
    const d = Math.abs(x.value / w - i);
    return { width: interpolate(d, [0, 1], [28, 8], 'clamp'), opacity: interpolate(d, [0, 1], [1, 0.35], 'clamp') };
  });
  return <Animated.View style={[{ height: 8, borderRadius: 4, backgroundColor: C.green }, a]} />;
}

export default function Onboarding() {
  const ins = useInsets();
  const setDark = useStatusBarDark();
  React.useEffect(() => setDark(true), []);
  const [w, setW] = useState(0);
  const [page, setPage] = useState(0);
  const x = useSharedValue(0);
  const ref = useRef<Animated.ScrollView>(null);
  const onScroll = useAnimatedScrollHandler((e) => { x.value = e.contentOffset.x; });
  useAnimatedReaction(() => (w ? Math.round(x.value / w) : 0), (p, prev) => { if (p !== prev) runOnJS(setPage)(p); }, [w]);
  const next = () => {
    if (page < 2) ref.current?.scrollTo({ x: (page + 1) * w, animated: true });
    else router.replace('/login');
  };
  return (
    <View style={{ flex: 1, backgroundColor: C.night }} onLayout={(e: LayoutChangeEvent) => setW(e.nativeEvent.layout.width)}>
      <DotGrid opacity={0.07} />
      <View style={{ paddingTop: ins.top + 12, paddingHorizontal: 22, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Mark size={22} />
          <Wordmark size={17} dark />
        </View>
        <Tap onPress={() => router.replace('/login')}><T v="title" c={C.mutedDark}>Skip</T></Tap>
      </View>
      <Marquee style={{ marginTop: 14, opacity: 0.9 }} items={['5 vehicles live', 'Visakhapatnam', 'Hyderabad', 'Tirupati', 'Kodad', '15 more by January']} />
      {w > 0 && (
        <Animated.ScrollView
          ref={ref}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onScroll={onScroll}
          scrollEventThrottle={16}
          style={{ flex: 1 }}
        >
          {SLIDES.map((_, i) => <Slide key={i} i={i} x={x} w={w} />)}
        </Animated.ScrollView>
      )}
      <View style={{ paddingHorizontal: 26, paddingBottom: ins.bottom + 18, gap: 22 }}>
        <View style={{ flexDirection: 'row', gap: 6 }}>{w > 0 && SLIDES.map((_, i) => <Dot key={i} i={i} x={x} w={w} />)}</View>
        <Button title={page === 2 ? 'Get started' : 'Next'} onPress={next} shine={page === 2} />
      </View>
    </View>
  );
}

