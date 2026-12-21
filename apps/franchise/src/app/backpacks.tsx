import React, { useState } from 'react';
import { View } from 'react-native';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';
import { Backpack, Minus, Plus, Truck } from 'lucide-react-native';
import { SETTINGS, dayLabel, inr } from '@sisdial/core';
import { Button, C, Header, R, Screen, T, Tap, shadow, useToast } from '@sisdial/ui';
import { useF } from '../store';

export default function Backpacks() {
  const toast = useToast();
  const { backpacks, set } = useF();
  const [devices, setDevices] = useState(6);
  const [days, setDays] = useState(2);
  const min = SETTINGS.backpack.minByTier[2];
  const amt = devices * days * SETTINGS.backpack.dailyPerDevice;
  return (
    <Screen header={<Header title="Backpack rental" sub="For your local events and customers" />}>
      <View style={[{ backgroundColor: C.card, borderRadius: R.lg, padding: 16, borderWidth: 1, borderColor: devices < min ? '#F0CACA' : C.line, gap: 14 }, shadow(1)]}>
        {([['Devices', devices, setDevices, `Minimum ${min} in Visakhapatnam (Tier 2)`], ['Days', days, setDays, `${inr(SETTINGS.backpack.dailyPerDevice)} per device per day`]] as const).map(([l, v, f, s]) => (
          <View key={l} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <View style={{ flex: 1 }}><T v="title">{l}</T><T v="caption" c={l === 'Devices' && devices < min ? C.red : C.muted}>{s}</T></View>
            <Tap onPress={() => f(Math.max(1, v - 1))} style={{ width: 38, height: 38, borderRadius: 19, borderWidth: 1.5, borderColor: C.line, alignItems: 'center', justifyContent: 'center' }}><Minus size={17} color={C.ink} /></Tap>
            <Animated.View key={v} entering={ZoomIn.springify()} style={{ minWidth: 30, alignItems: 'center' }}><T v="num">{v}</T></Animated.View>
            <Tap onPress={() => f(v + 1)} style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center' }}><Plus size={17} color={C.green} /></Tap>
          </View>
        ))}
        <Button title={`Order · ${inr(Math.round(amt * 1.18))} incl. GST`} disabled={devices < min} onPress={() => { set({ backpacks: [{ id: `BP-${330 + backpacks.length}`, city: 'Visakhapatnam', devices, days, start: backpacks[0].start, status: 'dispatched', amount: amt }, ...backpacks] }); toast('Backpack order placed'); }} />
      </View>
      <T v="h3" style={{ marginTop: 22, marginBottom: 10 }}>Your orders</T>
      {backpacks.map((b, i) => (
        <Animated.View key={b.id} entering={FadeInDown.delay(i * 70).springify()} style={[{ flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.card, borderRadius: R.lg, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: C.line }, shadow(1)]}>
          <View style={{ width: 42, height: 42, borderRadius: 12, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center' }}>{b.status === 'dispatched' ? <Truck size={19} color={C.green} /> : <Backpack size={19} color={C.green} />}</View>
          <View style={{ flex: 1 }}>
            <T v="title">{b.devices} devices · {b.city}</T>
            <T v="caption" c={C.muted}>{b.id} · {b.days} days from {dayLabel(b.start)}</T>
          </View>
          <T v="caption" c={b.status === 'dispatched' ? C.greenDark : C.muted} style={{ textTransform: 'capitalize' }}>{b.status}</T>
        </Animated.View>
      ))}
    </Screen>
  );
}
