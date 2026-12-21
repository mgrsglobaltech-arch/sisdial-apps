import React, { useEffect, useRef, useState } from 'react';
import { PanResponder, View } from 'react-native';
import { router } from 'expo-router';
import Animated, {
  Easing, FadeIn, FadeInDown, FadeInUp, FadeOut, interpolate, runOnJS, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withSpring, withTiming,
} from 'react-native-reanimated';
import { AlertTriangle, ChevronsRight, Clapperboard, MapPin, Navigation, Power, Wifi } from 'lucide-react-native';
import { DRIVER, SETTINGS, TODAY_ADS, cityById, tierOf, vehicleById } from '@sisdial/core';
import { C, DotGrid, F, MapView, PulseDot, R, Ring, T, Tap, glow, shadow, useInsets, useStatusBarDark, useToast } from '@sisdial/ui';
import { useD } from '../../store';

function SlideToStart({ onDone }: { onDone: () => void }) {
  const [w, setW] = useState(0);
  const x = useSharedValue(0);
  const max = Math.max(1, w - 64);
  const maxRef = useRef(max);
  maxRef.current = max;
  const pan = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderMove: (_, g) => { x.value = Math.max(0, Math.min(maxRef.current, g.dx)); },
    onPanResponderRelease: (_, g) => {
      if (g.dx > maxRef.current * 0.75) x.value = withTiming(maxRef.current, { duration: 150 }, () => runOnJS(onDone)());
      else x.value = withSpring(0);
    },
  })).current;
  const knob = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  const fill = useAnimatedStyle(() => ({ width: x.value + 64 }));
  const label = useAnimatedStyle(() => ({ opacity: interpolate(x.value, [0, max * 0.6], [1, 0]) }));
  const hint = useSharedValue(0);
  useEffect(() => { hint.value = withRepeat(withSequence(withTiming(1, { duration: 900 }), withTiming(0, { duration: 900 })), -1); }, []);
  const arrows = useAnimatedStyle(() => ({ transform: [{ translateX: hint.value * 6 }], opacity: 0.5 + hint.value * 0.5 }));
  return (
    <View onLayout={(e) => setW(e.nativeEvent.layout.width)} style={[{ height: 68, borderRadius: 34, backgroundColor: C.ink3, borderWidth: 1, borderColor: '#33383F', justifyContent: 'center', overflow: 'hidden' }]}>
      <Animated.View style={[{ position: 'absolute', left: 0, top: 0, bottom: 0, borderRadius: 34, backgroundColor: '#2D3D1C' }, fill]} />
      <Animated.View style={[{ position: 'absolute', left: 0, right: 0, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 8 }, label]}>
        <T v="title" c={C.white} style={{ fontFamily: F.heading, fontSize: 16 }}>Slide to go on duty</T>
        <Animated.View style={arrows}><ChevronsRight size={20} color={C.green} /></Animated.View>
      </Animated.View>
      <Animated.View {...pan.panHandlers} style={[{ position: 'absolute', left: 4, width: 60, height: 60, borderRadius: 30, backgroundColor: C.green, alignItems: 'center', justifyContent: 'center', cursor: 'grab' } as object, glow(C.green, 12), knob]}>
        <Power size={24} color={C.ink} strokeWidth={2.6} />
      </Animated.View>
    </View>
  );
}

export default function Duty() {
  const ins = useInsets();
  const toast = useToast();
  const setDark = useStatusBarDark();
  useEffect(() => setDark(true), []);
  const { onDuty, since, set, done } = useD();
  const v = vehicleById(DRIVER.vehicleId);
  const tier = tierOf(v.id);
  const [now, setNow] = useState(Date.now());
  const [ping, setPing] = useState(0);
  const [outside, setOutside] = useState(false);
  useEffect(() => {
    if (!onDuty) return;
    const t = setInterval(() => { setNow(Date.now()); setPing((p) => (p + 1) % 20); }, 1000);
    return () => clearInterval(t);
  }, [onDuty]);
  const shake = useSharedValue(0);
  const warn = useAnimatedStyle(() => ({ transform: [{ translateX: shake.value }] }));
  const leave = () => {
    setOutside(true);
    shake.value = withSequence(withTiming(-10, { duration: 60 }), withTiming(10, { duration: 60 }), withTiming(-6, { duration: 60 }), withTiming(0, { duration: 60 }));
    toast('You left the Jagadamba zone · admin notified', 'warn');
  };
  const secs = Math.floor((now - since) / 1000);
  const hms = `${Math.floor(secs / 3600)}:${String(Math.floor((secs % 3600) / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`;
  const totalNeeded = TODAY_ADS.reduce((s, a) => s + a.proofsNeeded, 0);
  const totalDone = TODAY_ADS.reduce((s, a) => s + Math.min(a.proofsNeeded, done[a.id] ?? 0), 0);
  const path = v.zone.slice(1, 8).map(([x, y]) => [v.coord[0] + (x - v.coord[0]) * 0.55, v.coord[1] + (y - v.coord[1]) * 0.55] as [number, number]);

  return (
    <View style={{ flex: 1, backgroundColor: C.night }}>
      {onDuty ? (
        <Animated.View entering={FadeIn.duration(600)} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}>
          <MapView zones={[{ id: v.id, ring: v.zone, selected: true }]} focus={{ center: v.coord, zoom: 13.4, key: 1 }} live={{ path, seconds: 50 }} />
        </Animated.View>
      ) : (
        <DotGrid opacity={0.08} />
      )}

      <View style={{ paddingTop: ins.top + 8, paddingHorizontal: 16 }}>
        <View style={[{ flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: 'rgba(20,22,26,0.92)', borderRadius: R.lg, padding: 12, borderWidth: 1, borderColor: '#2C3037' }]}>
          <View style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: C.ink3, alignItems: 'center', justifyContent: 'center' }}><T style={{ fontFamily: F.display, color: C.green, fontSize: 16 }}>R</T></View>
          <View style={{ flex: 1 }}>
            <T v="title" c={C.white}>{DRIVER.name}</T>
            <T v="caption" c={C.mutedDark}>{v.code} · {v.name}, {cityById(v.cityId).name}</T>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: onDuty ? '#22301A' : C.ink3, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 99 }}>
            {onDuty ? <PulseDot size={7} /> : <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: '#6E737B' }} />}
            <T v="caption" c={onDuty ? C.green : C.mutedDark}>{onDuty ? 'On duty' : 'Off duty'}</T>
          </View>
        </View>
        {onDuty && outside ? (
          <Animated.View entering={FadeInDown.springify()} style={[{ marginTop: 10, flexDirection: 'row', gap: 10, alignItems: 'center', backgroundColor: C.red, borderRadius: R.md, padding: 12 }, warn]}>
            <AlertTriangle size={20} color={C.white} />
            <View style={{ flex: 1 }}>
              <T v="title" c={C.white}>Outside your Shared zone</T>
              <T v="caption" c="#FFE1E1">Drive back towards Jagadamba Jn</T>
            </View>
            <Tap onPress={() => setOutside(false)} style={{ paddingHorizontal: 10, paddingVertical: 6, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 99 }}><T v="caption" c={C.white}>Back in</T></Tap>
          </Animated.View>
        ) : null}
      </View>

      {!onDuty ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 24 }}>
          <Animated.View entering={FadeInUp.springify()} style={{ alignItems: 'center' }}>
            <View style={{ width: 130, height: 130, borderRadius: 65, borderWidth: 2, borderColor: '#2C3037', alignItems: 'center', justifyContent: 'center' }}>
              <Power size={46} color="#4A4F57" />
            </View>
            <T style={{ fontFamily: F.display, fontSize: 28, color: C.white, marginTop: 22, letterSpacing: -0.8 }}>You’re off duty</T>
            <T v="body" c={C.mutedDark} center style={{ marginTop: 6 }}>LED run tonight {SETTINGS.ledHours[tier]} · {TODAY_ADS.length} ads to play</T>
          </Animated.View>
        </View>
      ) : (
        <View style={{ flex: 1 }} />
      )}

      <View style={{ paddingHorizontal: 16, paddingBottom: ins.bottom + 92, gap: 12 }}>
        {onDuty ? (
          <Animated.View entering={FadeInUp.springify().damping(15)} style={[{ backgroundColor: 'rgba(20,22,26,0.95)', borderRadius: R.xl, padding: 16, borderWidth: 1, borderColor: '#2C3037', gap: 14 }, shadow(3, '#000')]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
              <Ring progress={totalDone / totalNeeded} size={70} stroke={7} track="#2C3037">
                <T style={{ fontFamily: F.display, fontSize: 16, color: C.white }}>{totalDone}/{totalNeeded}</T>
              </Ring>
              <View style={{ flex: 1 }}>
                <T v="caption" c={C.mutedDark}>Proofs recorded tonight</T>
                <T style={{ fontFamily: F.display, fontSize: 26, color: C.white, fontVariant: ['tabular-nums'] }}>{hms}</T>
                <T v="caption" c={C.mutedDark}>on duty</T>
              </View>
            </View>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: C.ink3, borderRadius: R.md, padding: 10 }}>
                <Wifi size={14} color={C.green} />
                <T v="caption" c="#D5D8DC">Location sent {ping < 2 ? 'now' : `${ping % 15} s ago`}</T>
              </View>
              <Tap onPress={leave} style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: outside ? '#3A1F1F' : C.ink3, borderRadius: R.md, padding: 10 }}>
                <MapPin size={14} color={outside ? C.red : C.green} />
                <T v="caption" c="#D5D8DC">{outside ? 'Outside zone' : 'Inside zone · test exit'}</T>
              </Tap>
            </View>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Tap onPress={() => router.push('/(tabs)/ads')} style={{ flex: 1, height: 52, borderRadius: 26, backgroundColor: C.green, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                <Clapperboard size={18} color={C.ink} />
                <T v="title" style={{ fontFamily: F.heading }}>Record proof</T>
              </Tap>
              <Tap onPress={() => { set({ onDuty: false }); setOutside(false); toast('Off duty · location sharing stopped'); }} style={{ height: 52, paddingHorizontal: 18, borderRadius: 26, borderWidth: 1, borderColor: '#454A52', alignItems: 'center', justifyContent: 'center' }}>
                <T v="title" c={C.white}>End shift</T>
              </Tap>
            </View>
          </Animated.View>
        ) : (
          <Animated.View entering={FadeInUp.delay(200)} exiting={FadeOut} style={{ gap: 12 }}>
            <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center' }}>
              <MapPin size={14} color={C.mutedDark} />
              <T v="caption" c={C.mutedDark}>Location is shared only while you are on duty</T>
            </View>
            <SlideToStart onDone={() => { set({ onDuty: true, since: Date.now() }); toast('On duty · customers can see the vehicle live'); }} />
          </Animated.View>
        )}
      </View>
    </View>
  );
}
