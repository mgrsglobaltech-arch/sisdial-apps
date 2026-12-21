import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import Animated, { Easing, FadeIn, FadeInDown, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { BadgeCheck, MapPin, MessageCircle, Pause, Play, X } from 'lucide-react-native';
import { dayLabel, vehicleById } from '@sisdial/core';
import { C, F, LEDVehicle, R, T, Tap, useInsets, useStatusBarDark, useToast } from '@sisdial/ui';
import { useApp } from '../../store';

export default function ProofPlayer() {
  const { id, p } = useLocalSearchParams<{ id: string; p: string }>();
  const ins = useInsets();
  const toast = useToast();
  const setDark = useStatusBarDark();
  useEffect(() => setDark(true), []);
  const b = useApp((s) => s.bookings.find((x) => x.id === id));
  const proof = b?.proofs.find((x) => x.id === p) ?? b?.proofs[0];
  const [playing, setPlaying] = useState(true);
  const [sec, setSec] = useState(0);
  const prog = useSharedValue(0);
  const total = proof?.seconds ?? 30;
  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => setSec((s) => (s + 1 > total ? 0 : s + 1)), 1000);
    return () => clearInterval(t);
  }, [playing, total]);
  useEffect(() => { prog.value = withTiming(sec / total, { duration: 950, easing: Easing.linear }); }, [sec]);
  const bar = useAnimatedStyle(() => ({ width: `${prog.value * 100}%` as `${number}%` }));
  if (!b || !proof) return null;
  const v = vehicleById(b.vehicleId);
  return (
    <View style={{ flex: 1, backgroundColor: '#000' }}>
      <Tap haptic={false} scaleTo={1} onPress={() => setPlaying(!playing)} style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <LEDVehicle width={370} mode="night" banner="" driving={playing} />
        {!playing ? (
          <Animated.View entering={FadeIn} style={{ position: 'absolute', width: 70, height: 70, borderRadius: 35, backgroundColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center' }}>
            <Play size={30} color={C.white} fill={C.white} />
          </Animated.View>
        ) : null}
        {/* watermark */}
        <View pointerEvents="none" style={{ position: 'absolute', top: '30%', opacity: 0.12, transform: [{ rotate: '-18deg' }] }}>
          <T style={{ fontFamily: F.wordmark, fontSize: 46, color: C.white, letterSpacing: 6 }}>SISDIAL</T>
        </View>
      </Tap>

      <View style={{ position: 'absolute', top: ins.top + 8, left: 14, right: 14, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <Tap onPress={() => router.back()} style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: 'rgba(255,255,255,0.12)', alignItems: 'center', justifyContent: 'center' }}><X size={20} color={C.white} /></Tap>
        <View style={{ flex: 1 }}>
          <T v="title" c={C.white}>Proof · {dayLabel(proof.date)}</T>
          <T v="caption" c={C.mutedDark}>{b.id} · recorded in-app by {v.driver}</T>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#22301A', paddingHorizontal: 9, paddingVertical: 5, borderRadius: 99 }}>
          <BadgeCheck size={14} color={C.green} />
          <T v="caption" c={C.green}>Verified</T>
        </View>
      </View>

      {/* stamp */}
      <Animated.View entering={FadeInDown.delay(300).springify()} style={{ position: 'absolute', left: 14, right: 14, bottom: ins.bottom + 96, backgroundColor: 'rgba(10,12,14,0.78)', borderRadius: R.md, padding: 12, borderWidth: 1, borderColor: '#2C3037', gap: 3 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: '#FF4D4D' }} />
          <T style={{ fontFamily: F.bodySemi, fontSize: 12, color: C.white }}>{dayLabel(proof.date)} 2026 · {proof.time}</T>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <MapPin size={12} color={C.green} />
          <T style={{ fontFamily: F.bodyMed, fontSize: 12, color: '#D5D8DC' }}>{proof.lat.toFixed(5)} N, {proof.lng.toFixed(5)} E · {proof.area}</T>
        </View>
        <T style={{ fontFamily: F.display, fontSize: 12, color: C.green, letterSpacing: 1 }}>VEHICLE {proof.vehicleCode}</T>
      </Animated.View>

      <View style={{ position: 'absolute', left: 14, right: 14, bottom: ins.bottom + 14, gap: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Tap onPress={() => setPlaying(!playing)}>{playing ? <Pause size={20} color={C.white} /> : <Play size={20} color={C.white} />}</Tap>
          <View style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: '#33373E', overflow: 'hidden' }}>
            <Animated.View style={[{ height: 4, backgroundColor: C.green }, bar]} />
          </View>
          <T v="caption" c={C.mutedDark}>0:{String(sec).padStart(2, '0')} / 0:{total}</T>
        </View>
        <Tap onPress={() => toast('Shared on WhatsApp')} style={{ height: 48, borderRadius: 24, backgroundColor: '#1F8F4E', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
          <MessageCircle size={18} color={C.white} />
          <T v="title" c={C.white}>Share on WhatsApp</T>
        </Tap>
      </View>
    </View>
  );
}
