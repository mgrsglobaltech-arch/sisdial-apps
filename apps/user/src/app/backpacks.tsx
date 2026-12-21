import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import Animated, { FadeInDown, useAnimatedStyle, useSharedValue, withSequence, withTiming, ZoomIn } from 'react-native-reanimated';
import { AlertCircle, Backpack, Minus, PackageCheck, Plus, Truck } from 'lucide-react-native';
import { SETTINGS, TODAY, addDays, dayLabel, inr, type Tier } from '@sisdial/core';
import { Button, C, Calendar, DotGrid, F, Header, R, Screen, T, Tap, shadow, useToast, type DayState } from '@sisdial/ui';

const CITIES: [string, Tier][] = [['Hyderabad', 1], ['Vijayawada', 1], ['Visakhapatnam', 2], ['Nellore', 3], ['Ongole', 3], ['Kakinada', 3], ['Tirupati', 3]];

function Stepper({ value, onChange, min = 1, label, sub }: { value: number; onChange: (n: number) => void; min?: number; label: string; sub?: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 }}>
      <View style={{ flex: 1 }}><T v="title">{label}</T>{sub ? <T v="caption" c={C.muted}>{sub}</T> : null}</View>
      <Tap onPress={() => onChange(Math.max(min, value - 1))} style={{ width: 38, height: 38, borderRadius: 19, borderWidth: 1.5, borderColor: C.line, alignItems: 'center', justifyContent: 'center' }}><Minus size={17} color={C.ink} /></Tap>
      <Animated.View key={value} entering={ZoomIn.springify().damping(12)} style={{ minWidth: 34, alignItems: 'center' }}><T v="num">{value}</T></Animated.View>
      <Tap onPress={() => onChange(value + 1)} style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center' }}><Plus size={17} color={C.green} /></Tap>
    </View>
  );
}

export default function Backpacks() {
  const toast = useToast();
  const [city, setCity] = useState(CITIES[0]);
  const [devices, setDevices] = useState(10);
  const [days, setDays] = useState(2);
  const [start, setStart] = useState<Set<string>>(new Set([addDays(TODAY, SETTINGS.backpack.leadDays)]));
  const [ordered, setOrdered] = useState(false);
  const min = SETTINGS.backpack.minByTier[city[1]];
  const below = devices < min;
  const shake = useSharedValue(0);
  useEffect(() => { if (below) shake.value = withSequence(withTiming(-8, { duration: 50 }), withTiming(8, { duration: 50 }), withTiming(0, { duration: 60 })); }, [below, city]);
  const sh = useAnimatedStyle(() => ({ transform: [{ translateX: shake.value }] }));
  const sub = devices * days * SETTINGS.backpack.dailyPerDevice;
  const gst = Math.round(sub * SETTINGS.gstRate);
  const s0 = [...start][0];

  if (ordered) {
    return (
      <Screen header={<Header title="Backpack order" />}>
        <Animated.View entering={FadeInDown.springify()} style={{ backgroundColor: C.ink, borderRadius: R.xl, padding: 18 }}>
          <T v="caption" c={C.green}>BP-322 · paid</T>
          <T v="h1" c={C.white} style={{ marginTop: 4 }}>{devices} backpacks · {city[0]}</T>
          <T v="small" c={C.mutedDark}>{days} days from {dayLabel(s0)}</T>
        </Animated.View>
        {[
          [PackageCheck, 'Order confirmed', 'Payment received', true],
          [Backpack, 'Equipment & team assigned', 'With the nearest franchise partner', true],
          [Truck, 'Dispatched', `Reaches ${city[0]} by ${dayLabel(addDays(s0, -1))}`, false],
        ].map(([I, t, s, done], i) => {
          const Icon = I as typeof Truck;
          return (
            <Animated.View key={t as string} entering={FadeInDown.delay(200 + i * 200).springify()} style={{ flexDirection: 'row', gap: 12, marginTop: 16 }}>
              <View style={{ alignItems: 'center' }}>
                <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: done ? C.green : C.card, borderWidth: 1, borderColor: done ? C.green : C.line, alignItems: 'center', justifyContent: 'center' }}><Icon size={18} color={C.ink} /></View>
                {i < 2 ? <View style={{ width: 2, flex: 1, minHeight: 18, backgroundColor: done ? C.green : C.line, marginTop: 4 }} /> : null}
              </View>
              <View style={{ flex: 1, paddingTop: 2 }}><T v="title">{t as string}</T><T v="caption" c={C.muted}>{s as string}</T></View>
            </Animated.View>
          );
        })}
      </Screen>
    );
  }

  return (
    <Screen
      header={<Header title="Backpack billboards" sub="Walking LED billboards for events & launches" />}
      footer={
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <View style={{ flex: 1 }}>
            <T v="caption" c={C.muted}>{devices} × {days} days × {inr(SETTINGS.backpack.dailyPerDevice)} + GST</T>
            <T v="num" style={{ fontSize: 22 }}>{inr(sub + gst)}</T>
          </View>
          <Button title="Request & pay" full={false} disabled={below || !s0} onPress={() => { setOrdered(true); toast('Backpack order placed'); }} />
        </View>
      }
    >
      <Animated.View entering={FadeInDown.springify()} style={{ backgroundColor: C.ink, borderRadius: R.xl, padding: 18, overflow: 'hidden', flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <DotGrid opacity={0.1} />
        <View style={{ width: 58, height: 58, borderRadius: 18, backgroundColor: C.green, alignItems: 'center', justifyContent: 'center' }}><Backpack size={28} color={C.ink} /></View>
        <View style={{ flex: 1 }}>
          <T style={{ fontFamily: F.display, fontSize: 22, color: C.white }}>{inr(SETTINGS.backpack.dailyPerDevice)}<T v="caption" c={C.mutedDark}> / device / day</T></T>
          <T v="caption" c={C.mutedDark}>Book at least {SETTINGS.backpack.leadDays} days before your campaign</T>
        </View>
      </Animated.View>

      <T v="h3" style={{ marginTop: 20, marginBottom: 10 }}>City</T>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {CITIES.map((c) => (
          <Tap key={c[0]} onPress={() => setCity(c)} style={{ paddingHorizontal: 13, paddingVertical: 9, borderRadius: 99, backgroundColor: city[0] === c[0] ? C.ink : C.card, borderWidth: 1, borderColor: city[0] === c[0] ? C.ink : C.line }}>
            <T v="title" c={city[0] === c[0] ? C.white : C.ink} style={{ fontSize: 13 }}>{c[0]} <T v="caption" c={city[0] === c[0] ? C.green : C.muted}>T{c[1]}</T></T>
          </Tap>
        ))}
      </View>

      <View style={[{ marginTop: 16, backgroundColor: C.card, borderRadius: R.lg, paddingHorizontal: 14, borderWidth: 1, borderColor: below ? '#F0CACA' : C.line }, shadow(1)]}>
        <Animated.View style={sh}>
          <Stepper label="Devices" sub={`Minimum ${min} in Tier ${city[1]} cities`} value={devices} onChange={setDevices} />
        </Animated.View>
        <View style={{ height: 1, backgroundColor: C.line }} />
        <Stepper label="Days" value={days} onChange={setDays} />
      </View>
      {below ? (
        <Animated.View entering={FadeInDown} style={{ flexDirection: 'row', gap: 8, alignItems: 'center', marginTop: 10, backgroundColor: C.redSoft, padding: 10, borderRadius: R.md }}>
          <AlertCircle size={16} color={C.red} />
          <T v="small" c="#8E2B2B">{city[0]} needs at least {min} devices.</T>
        </Animated.View>
      ) : null}

      <T v="h3" style={{ marginTop: 20, marginBottom: 10 }}>Campaign start</T>
      <View style={[{ backgroundColor: C.card, borderRadius: R.lg, padding: 14, borderWidth: 1, borderColor: C.line }, shadow(1)]}>
        <Calendar getState={(d): DayState => (d < addDays(TODAY, SETTINGS.backpack.leadDays) ? 'past' : 'open')} selected={start} onPress={(d) => d >= addDays(TODAY, SETTINGS.backpack.leadDays) ? setStart(new Set([d])) : toast('Book at least 3 days ahead')} legend={false} />
      </View>
    </Screen>
  );
}
