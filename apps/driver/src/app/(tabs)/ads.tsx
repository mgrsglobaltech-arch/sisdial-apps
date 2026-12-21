import React from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Camera, CheckCircle2, Timer } from 'lucide-react-native';
import { DRIVER, SETTINGS, TODAY_ADS, tierOf, vehicleById } from '@sisdial/core';
import { C, F, ProductPill, R, Screen, T, Tap, shadow, useToast } from '@sisdial/ui';
import { useD } from '../../store';

export default function Ads() {
  const toast = useToast();
  const { done, onDuty } = useD();
  const v = vehicleById(DRIVER.vehicleId);
  return (
    <Screen>
      <T v="h1">Tonight’s ads</T>
      <T v="small" c={C.muted} style={{ marginBottom: 14 }}>{v.name} · {SETTINGS.ledHours[tierOf(v.id)]} · {TODAY_ADS.length} of 10 Shared slots</T>
      <View style={{ backgroundColor: C.blueSoft, borderRadius: R.md, padding: 12, marginBottom: 14 }}>
        <T v="small" c="#1F5BB0">Record 1 proof per Shared ad and 2 per Solo ad (start and mid-run). Missing proofs hold the day’s payout.</T>
      </View>
      {TODAY_ADS.map((a, i) => {
        const d = Math.min(a.proofsNeeded, done[a.id] ?? 0);
        const ok = d >= a.proofsNeeded;
        return (
          <Animated.View key={a.id} entering={FadeInDown.delay(i * 70).springify()} style={[{ backgroundColor: C.card, borderRadius: R.lg, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: ok ? '#CFE3B5' : C.line, flexDirection: 'row', alignItems: 'center', gap: 12 }, shadow(1)]}>
            <View style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: ok ? C.green : C.ink, alignItems: 'center', justifyContent: 'center' }}>
              <T style={{ fontFamily: F.display, fontSize: 16, color: ok ? C.ink : C.green }}>{i + 1}</T>
            </View>
            <View style={{ flex: 1, gap: 4 }}>
              <T v="title" numberOfLines={1}>{a.customer}</T>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <ProductPill product={a.product} />
                {a.status === 'review' ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}><Timer size={12} color={C.amber} /><T v="caption" c={C.amber}>Creative in review</T></View> : null}
              </View>
            </View>
            {ok ? (
              <View style={{ alignItems: 'center' }}><CheckCircle2 size={24} color={C.greenDark} /><T v="caption" c={C.greenDark}>{d}/{a.proofsNeeded}</T></View>
            ) : (
              <Tap onPress={() => (onDuty ? router.push(`/record?id=${a.id}`) : toast('Go on duty first', 'warn'))} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: C.green, borderRadius: 99, paddingHorizontal: 12, paddingVertical: 9 }}>
                <Camera size={15} color={C.ink} />
                <T v="caption" style={{ fontFamily: F.bodySemi }}>Proof {d}/{a.proofsNeeded}</T>
              </Tap>
            )}
          </Animated.View>
        );
      })}
    </Screen>
  );
}
