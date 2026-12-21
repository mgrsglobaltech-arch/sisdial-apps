import React from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { MessageCircle } from 'lucide-react-native';
import { inr, rangeLabel, vehicleById, PRODUCTS } from '@sisdial/core';
import { Button, C, Confetti, DotGrid, F, R, SuccessBurst, T, useInsets, useStatusBarDark } from '@sisdial/ui';
import { useApp } from '../store';

export default function Success() {
  const ins = useInsets();
  const setDark = useStatusBarDark();
  React.useEffect(() => setDark(true), []);
  const { lastOrder, bookings } = useApp();
  const items = bookings.filter((b) => lastOrder.includes(b.id));
  return (
    <View style={{ flex: 1, backgroundColor: C.night, paddingTop: ins.top + 30, paddingHorizontal: 22, paddingBottom: ins.bottom + 20 }}>
      <DotGrid opacity={0.08} />
      <View style={{ alignItems: 'center' }}>
        <SuccessBurst size={96} />
        <Animated.View entering={FadeInUp.delay(300)}>
          <T style={{ fontFamily: F.display, fontSize: 30, color: C.white, textAlign: 'center', letterSpacing: -1 }}>Booking confirmed!</T>
          <T v="body" c={C.mutedDark} center style={{ marginTop: 6 }}>Your ad will be on the road soon.</T>
        </Animated.View>
      </View>
      <View style={{ flex: 1, marginTop: 22, gap: 10 }}>
        {items.map((b, i) => (
          <Animated.View key={b.id} entering={FadeInDown.delay(500 + i * 120).springify()} style={{ backgroundColor: C.ink2, borderRadius: R.lg, padding: 14, borderWidth: 1, borderColor: C.lineDark, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <View style={{ width: 8, alignSelf: 'stretch', borderRadius: 4, backgroundColor: C.green }} />
            <View style={{ flex: 1 }}>
              <T v="caption" c={C.green}>{b.id}</T>
              <T v="title" c={C.white}>{vehicleById(b.vehicleId).name} · {PRODUCTS[b.product].name}</T>
              <T v="caption" c={C.mutedDark}>{rangeLabel(b.start, b.end)}</T>
            </View>
            <T v="title" c={C.white}>{inr(b.amount)}</T>
          </Animated.View>
        ))}
        <Animated.View entering={FadeInDown.delay(900)} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#16231A', borderRadius: R.md, padding: 12 }}>
          <MessageCircle size={18} color={C.green} />
          <T v="small" c="#CFE3B5" style={{ flex: 1 }}>Confirmation and GST invoice sent on WhatsApp.</T>
        </Animated.View>
      </View>
      <View style={{ gap: 10 }}>
        <Button title="View my bookings" onPress={() => router.replace('/(tabs)/bookings')} />
        <Button title="Back to map" kind="dark" onPress={() => router.replace('/(tabs)/home')} style={{ backgroundColor: C.ink3 }} />
      </View>
      <Confetti count={60} />
    </View>
  );
}
