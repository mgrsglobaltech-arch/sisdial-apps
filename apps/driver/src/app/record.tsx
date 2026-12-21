import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import Animated, { FadeIn, FadeInDown, FadeInUp, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { ImageOff, MapPin, RotateCcw, Send, X } from 'lucide-react-native';
import { DRIVER, TODAY, TODAY_ADS, dayLabel, vehicleById } from '@sisdial/core';
import { Button, C, Confetti, F, LEDVehicle, R, Ring, SuccessBurst, T, Tap, useInsets, useStatusBarDark } from '@sisdial/ui';
import { useD } from '../store';

function Corner({ s }: { s: object }) {
  return <View style={[{ position: 'absolute', width: 34, height: 34, borderColor: C.white, opacity: 0.85 }, s]} />;
}

export default function Record() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const ins = useInsets();
  const setDark = useStatusBarDark();
  useEffect(() => setDark(true), []);
  const addProof = useD((s) => s.addProof);
  const ad = TODAY_ADS.find((a) => a.id === id) ?? TODAY_ADS[0];
  const v = vehicleById(DRIVER.vehicleId);
  const [phase, setPhase] = useState<'ready' | 'rec' | 'review' | 'upload' | 'done'>('ready');
  const [sec, setSec] = useState(0);
  const [up, setUp] = useState(0);
  const [clock, setClock] = useState(new Date());
  useEffect(() => { const t = setInterval(() => setClock(new Date()), 1000); return () => clearInterval(t); }, []);
  useEffect(() => {
    if (phase !== 'rec') return;
    const t = setInterval(() => setSec((s) => { if (s >= 59) { setPhase('review'); return 60; } return s + 1; }), 1000);
    return () => clearInterval(t);
  }, [phase]);
  useEffect(() => {
    if (phase !== 'upload') return;
    const t = setInterval(() => setUp((u) => { if (u >= 1) { clearInterval(t); setPhase('done'); addProof(ad.id); return 1; } return Math.min(1, u + 0.07); }), 110);
    return () => clearInterval(t);
  }, [phase]);
  const blink = useSharedValue(1);
  useEffect(() => { blink.value = withRepeat(withTiming(0.2, { duration: 500 }), -1, true); }, []);
  const dot = useAnimatedStyle(() => ({ opacity: blink.value }));
  const time = clock.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', second: '2-digit' });

  if (phase === 'done') {
    return (
      <View style={{ flex: 1, backgroundColor: C.night, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <SuccessBurst size={96} />
        <Animated.View entering={FadeInUp.delay(300)} style={{ alignItems: 'center' }}>
          <T style={{ fontFamily: F.display, fontSize: 28, color: C.white }}>Proof sent!</T>
          <T v="body" c={C.mutedDark} center style={{ marginTop: 6 }}>Delivered to {ad.customer} on WhatsApp and in the app. Franchise and admin notified.</T>
        </Animated.View>
        <Button title="Back to tonight’s ads" style={{ marginTop: 30 }} onPress={() => router.back()} />
        <Confetti />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#000' }}>
      {/* simulated camera feed */}
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
        <View style={{ transform: [{ scale: 1.25 }] }}><LEDVehicle width={340} mode="night" driving={phase === 'rec'} /></View>
        <View pointerEvents="none" style={{ position: 'absolute', top: 0, bottom: 0, left: '33.3%', width: 1, backgroundColor: 'rgba(255,255,255,0.12)' }} />
        <View pointerEvents="none" style={{ position: 'absolute', top: 0, bottom: 0, left: '66.6%', width: 1, backgroundColor: 'rgba(255,255,255,0.12)' }} />
        <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: '33.3%', height: 1, backgroundColor: 'rgba(255,255,255,0.12)' }} />
        <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: '66.6%', height: 1, backgroundColor: 'rgba(255,255,255,0.12)' }} />
        <Corner s={{ top: '22%', left: 24, borderTopWidth: 3, borderLeftWidth: 3, borderTopLeftRadius: 8 }} />
        <Corner s={{ top: '22%', right: 24, borderTopWidth: 3, borderRightWidth: 3, borderTopRightRadius: 8 }} />
        <Corner s={{ bottom: '28%', left: 24, borderBottomWidth: 3, borderLeftWidth: 3, borderBottomLeftRadius: 8 }} />
        <Corner s={{ bottom: '28%', right: 24, borderBottomWidth: 3, borderRightWidth: 3, borderBottomRightRadius: 8 }} />
      </View>

      <View style={{ position: 'absolute', top: ins.top + 8, left: 14, right: 14, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <Tap onPress={() => router.back()} style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: 'rgba(255,255,255,0.14)', alignItems: 'center', justifyContent: 'center' }}><X size={20} color={C.white} /></Tap>
        <View style={{ flex: 1 }}>
          <T v="title" c={C.white}>Proof · {ad.customer}</T>
          <T v="caption" c={C.mutedDark}>Show the ad playing on the screen</T>
        </View>
        {phase === 'rec' ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(0,0,0,0.6)', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 99 }}>
            <Animated.View style={[{ width: 8, height: 8, borderRadius: 4, backgroundColor: '#FF3B3B' }, dot]} />
            <T style={{ fontFamily: F.bodySemi, fontSize: 13, color: C.white, fontVariant: ['tabular-nums'] }}>0:{String(sec).padStart(2, '0')}</T>
          </View>
        ) : null}
      </View>

      {/* burned-in stamp */}
      <Animated.View entering={FadeIn} style={{ position: 'absolute', left: 14, bottom: ins.bottom + 150, backgroundColor: 'rgba(0,0,0,0.55)', borderRadius: R.sm, padding: 10, gap: 2 }}>
        <T style={{ fontFamily: F.bodySemi, fontSize: 11.5, color: C.white }}>{dayLabel(TODAY)} 2026 · {time}</T>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          <MapPin size={11} color={C.green} />
          <T style={{ fontFamily: F.bodyMed, fontSize: 11.5, color: '#D5D8DC' }}>{v.coord[1].toFixed(5)} N, {v.coord[0].toFixed(5)} E</T>
        </View>
        <T style={{ fontFamily: F.display, fontSize: 11.5, color: C.green, letterSpacing: 1 }}>VEHICLE {v.code}</T>
      </Animated.View>
      <View pointerEvents="none" style={{ position: 'absolute', right: 16, bottom: ins.bottom + 156, opacity: 0.5 }}>
        <T style={{ fontFamily: F.wordmark, fontSize: 15, color: C.white, letterSpacing: 2 }}>SISDIAL</T>
      </View>

      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingBottom: ins.bottom + 22, paddingTop: 18, alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.55)' }}>
        {phase === 'ready' || phase === 'rec' ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', width: '100%' }}>
            <View style={{ position: 'absolute', left: 26, alignItems: 'center', gap: 4, opacity: 0.6 }}>
              <ImageOff size={20} color={C.white} />
              <T style={{ fontFamily: F.bodyMed, fontSize: 9.5, color: C.white }}>No gallery</T>
            </View>
            <Tap onPress={() => (phase === 'ready' ? setPhase('rec') : sec >= 5 ? setPhase('review') : null)} style={{ width: 82, height: 82, borderRadius: 41, borderWidth: 4, borderColor: C.white, alignItems: 'center', justifyContent: 'center' }}>
              <Animated.View style={{ width: phase === 'rec' ? 30 : 64, height: phase === 'rec' ? 30 : 64, borderRadius: phase === 'rec' ? 8 : 32, backgroundColor: '#FF3B3B' }} />
            </Tap>
            {phase === 'rec' && sec < 5 ? <T v="caption" c={C.mutedDark} style={{ position: 'absolute', right: 20 }}>min 5 s</T> : null}
          </View>
        ) : phase === 'review' ? (
          <Animated.View entering={FadeInDown} style={{ flexDirection: 'row', gap: 10, paddingHorizontal: 16, width: '100%' }}>
            <Tap onPress={() => { setSec(0); setPhase('ready'); }} style={{ height: 54, paddingHorizontal: 18, borderRadius: 27, borderWidth: 1, borderColor: '#555A62', flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <RotateCcw size={18} color={C.white} /><T v="title" c={C.white}>Retake</T>
            </Tap>
            <Tap onPress={() => setPhase('upload')} style={{ flex: 1, height: 54, borderRadius: 27, backgroundColor: C.green, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
              <Send size={18} color={C.ink} /><T v="title" style={{ fontFamily: F.heading }}>Submit {sec}s video</T>
            </Tap>
          </Animated.View>
        ) : (
          <Animated.View entering={FadeIn} style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            <Ring progress={up} size={56} stroke={5} track="#33373E"><T v="caption" c={C.white}>{Math.round(up * 100)}%</T></Ring>
            <View><T v="title" c={C.white}>Uploading proof…</T><T v="caption" c={C.mutedDark}>Queued safely if the network drops</T></View>
          </Animated.View>
        )}
      </View>
    </View>
  );
}
