import React from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import Animated, { FadeInDown, FadeInRight, useAnimatedStyle, useSharedValue, withDelay, withSpring } from 'react-native-reanimated';
import { AlertTriangle, ArrowUpRight, ChevronRight, FileVideo, Palette, Radio, ShieldCheck } from 'lucide-react-native';
import { EARNINGS, FRANCHISEE, TODAY, availability, cityById, dayLabel, inr, vehicleById } from '@sisdial/core';
import { C, CountUp, DotGrid, F, Mark, PulseDot, R, Screen, T, Tap, glow, shadow } from '@sisdial/ui';
import { useF } from '../../store';

function Spark({ data }: { data: number[] }) {
  const max = Math.max(...data);
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 5, height: 46 }}>
      {data.map((v, i) => <Bar key={i} h={v / max} i={i} last={i === data.length - 1} />)}
    </View>
  );
}
function Bar({ h, i, last }: { h: number; i: number; last: boolean }) {
  const s = useSharedValue(0);
  React.useEffect(() => { s.value = withDelay(250 + i * 80, withSpring(h, { damping: 12 })); }, []);
  const a = useAnimatedStyle(() => ({ height: `${s.value * 100}%` as `${number}%` }));
  return <Animated.View style={[{ width: 10, borderRadius: 3, backgroundColor: last ? C.green : '#3A4030' }, last && glow(C.green, 6), a]} />;
}

export default function Dashboard() {
  const drivers = useF((s) => s.drivers);
  const bookings = useF((s) => s.bookings);
  const pending = [
    { icon: Palette, text: 'Swagath Bakery · design in progress', sub: 'Starts in 2 days on RK Beach', to: '/(tabs)/bookings', tone: C.blue },
    { icon: FileVideo, text: '2 new ad files to load', sub: 'Jagadamba · tonight', to: '/files', tone: C.greenDark },
    { icon: AlertTriangle, text: 'Proof missing · yesterday', sub: 'RK Beach · Hotel Daspalla', to: '/files', tone: C.red },
  ];
  return (
    <Screen>
      <Animated.View entering={FadeInDown.springify()} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 14 }}>
        <Mark size={26} />
        <View style={{ flex: 1 }}>
          <T v="caption" c={C.muted}>Good evening,</T>
          <T v="h2">{FRANCHISEE.owner}</T>
        </View>
        <View style={{ backgroundColor: C.ink, borderRadius: 99, paddingHorizontal: 10, paddingVertical: 5 }}><T v="caption" c={C.green}>{FRANCHISEE.model} · {FRANCHISEE.name}</T></View>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(80).springify()} style={[{ backgroundColor: C.ink, borderRadius: R.xl, padding: 18, overflow: 'hidden' }, shadow(3)]}>
        <DotGrid opacity={0.1} />
        <View style={{ position: 'absolute', right: -50, top: -50, width: 180, height: 180, borderRadius: 90, backgroundColor: C.green, opacity: 0.12 }} />
        <T v="label" c={C.mutedDark}>Your share this week · 70%</T>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' }}>
          <View>
            <CountUp to={EARNINGS.week} format={(n) => inr(Math.round(n))} style={{ fontFamily: F.display, fontSize: 38, lineHeight: 44, color: C.white, letterSpacing: -1.2, marginTop: 6 }} />
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <ArrowUpRight size={14} color={C.green} />
              <T v="caption" c={C.green}>+10% vs last week</T>
            </View>
          </View>
          <Spark data={EARNINGS.weekly} />
        </View>
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 16 }}>
          <View style={{ flex: 1, backgroundColor: C.ink3, borderRadius: R.md, padding: 10 }}>
            <T v="caption" c={C.mutedDark}>This month</T>
            <T v="title" c={C.white}>{inr(EARNINGS.month)}</T>
          </View>
          <View style={{ flex: 1, backgroundColor: C.ink3, borderRadius: R.md, padding: 10 }}>
            <T v="caption" c={C.mutedDark}>Next payout</T>
            <T v="title" c={C.white}>{dayLabel(EARNINGS.nextPayout)}</T>
          </View>
        </View>
      </Animated.View>

      <T v="h3" style={{ marginTop: 22, marginBottom: 10 }}>Tonight on your vehicles</T>
      {FRANCHISEE.vehicleIds.map((id, i) => {
        const v = vehicleById(id);
        const a = availability(id, TODAY);
        const live = bookings.filter((b) => b.vehicleId === id && b.start <= TODAY && b.end >= TODAY && b.product !== 'static').length;
        const d = drivers.find((x) => x.vehicleId === id);
        return (
          <Animated.View key={id} entering={FadeInRight.delay(150 + i * 100).springify()}>
            <Tap onPress={() => router.push(`/vehicle/${id}`)} scaleTo={0.98} style={[{ backgroundColor: C.card, borderRadius: R.lg, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: C.line }, shadow(1)]}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <View>
                  <T v="title">{v.name}</T>
                  <T v="caption" c={C.muted}>{v.code} · {cityById(v.cityId).name}</T>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: d?.onDuty ? C.greenSoft : '#F1EFE8', paddingHorizontal: 9, paddingVertical: 4, borderRadius: 99 }}>
                  {d?.onDuty ? <PulseDot size={6} /> : <Radio size={12} color={C.muted} />}
                  <T v="caption" c={d?.onDuty ? C.greenDark : C.muted}>{d?.name} · {d?.onDuty ? 'on duty' : 'off duty'}</T>
                </View>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 12 }}>
                <View style={{ flexDirection: 'row', gap: 3 }}>
                  {Array.from({ length: 10 }).map((_, k) => (
                    <Animated.View key={k} entering={FadeInDown.delay(300 + k * 40)} style={{ width: 10, height: 20, borderRadius: 3, backgroundColor: k < Math.max(live, a.sharedBooked) ? C.green : '#E4E1D6' }} />
                  ))}
                </View>
                <T v="caption" c={C.muted} style={{ flex: 1 }}>{Math.max(live, a.sharedBooked)}/10 Shared ads tonight</T>
                <ChevronRight size={18} color={C.muted} />
              </View>
            </Tap>
          </Animated.View>
        );
      })}

      <T v="h3" style={{ marginTop: 14, marginBottom: 10 }}>Needs your attention</T>
      <View style={[{ backgroundColor: C.card, borderRadius: R.lg, borderWidth: 1, borderColor: C.line }, shadow(1)]}>
        {pending.map((p, i) => (
          <Animated.View key={p.text} entering={FadeInDown.delay(300 + i * 80)}>
            <Tap onPress={() => router.push(p.to)} scaleTo={0.98} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderTopWidth: i ? 1 : 0, borderColor: C.line }}>
              <View style={{ width: 38, height: 38, borderRadius: 12, backgroundColor: C.paper, alignItems: 'center', justifyContent: 'center' }}><p.icon size={18} color={p.tone} /></View>
              <View style={{ flex: 1 }}><T v="title" style={{ fontSize: 14 }}>{p.text}</T><T v="caption" c={C.muted}>{p.sub}</T></View>
              <ChevronRight size={18} color={C.muted} />
            </Tap>
          </Animated.View>
        ))}
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 14, backgroundColor: C.greenSoft, borderRadius: R.md, padding: 12 }}>
        <ShieldCheck size={17} color={C.greenDark} />
        <T v="small" c={C.greenDark}>KYC approved · payouts to {FRANCHISEE.kyc.bank}</T>
      </View>
    </Screen>
  );
}
