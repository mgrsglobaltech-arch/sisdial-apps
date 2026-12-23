import React, { useState } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import Animated, { FadeInDown, LinearTransition } from 'react-native-reanimated';
import { ChevronRight, PlayCircle, Radio } from 'lucide-react-native';
import { TODAY, cityById, daysBetween, inr, rangeLabel, vehicleById, PRODUCTS, type Booking } from '@sisdial/core';
import { C, F, ProductPill, PulseDot, R, Ring, Screen, Segmented, T, Tap, shadow } from '@sisdial/ui';
import { useApp } from '../../store';

const STATUS: Record<Booking['status'], [string, string, string]> = {
  paid: ['Paid · awaiting creative', C.amberSoft, '#8A5B00'],
  creative: ['Design in progress', C.blueSoft, '#1F5BB0'],
  live: ['Live now', C.greenSoft, C.greenDark],
  completed: ['Completed', '#ECEAE2', C.muted],
  cancelled: ['Cancelled', C.redSoft, C.red],
};

export function BookingCard({ b, i }: { b: Booking; i: number }) {
  const v = vehicleById(b.vehicleId);
  const done = b.status === 'completed' ? b.days : b.status === 'live' ? Math.min(b.days, daysBetween(b.start, TODAY)) : 0;
  const [label, bg, fg] = STATUS[b.status];
  return (
    <Animated.View entering={FadeInDown.delay(i * 80).springify()} layout={LinearTransition}>
      <Tap onPress={() => router.push(`/booking/${b.id}`)} scaleTo={0.98} style={[{ backgroundColor: C.card, borderRadius: R.lg, padding: 14, borderWidth: 1, borderColor: b.status === 'live' ? C.green : C.line, flexDirection: 'row', gap: 14, alignItems: 'center' }, shadow(1)]}>
        <Ring progress={done / b.days} size={62} stroke={6}>
          <T style={{ fontFamily: F.display, fontSize: 15 }}>{done}<T v="caption" c={C.muted}>/{b.days}</T></T>
        </Ring>
        <View style={{ flex: 1, gap: 3 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            {b.status === 'live' ? <PulseDot size={7} /> : null}
            <T v="caption" c={fg} style={{ fontFamily: F.bodySemi }}>{label}</T>
          </View>
          <T v="title">{v.name} · {cityById(v.cityId).name}</T>
          <T v="caption" c={C.muted}>{b.id} · {rangeLabel(b.start, b.end)}</T>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 3 }}>
            <ProductPill product={b.product} />
            {b.proofs.length ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}><PlayCircle size={13} color={C.greenDark} /><T v="caption" c={C.greenDark}>{b.proofs.length} proofs</T></View> : null}
          </View>
        </View>
        <ChevronRight size={18} color={C.muted} />
      </Tap>
    </Animated.View>
  );
}

export default function Bookings() {
  const bookings = useApp((s) => s.bookings);
  const [tab, setTab] = useState<'upcoming' | 'live' | 'done'>('live');
  const list = bookings.filter((b) => (tab === 'live' ? b.status === 'live' : tab === 'upcoming' ? ['paid', 'creative'].includes(b.status) : ['completed', 'cancelled'].includes(b.status)));
  const liveCount = bookings.filter((b) => b.status === 'live').length;
  return (
    <Screen>
      <T v="h1">Bookings</T>
      <T v="small" c={C.muted} style={{ marginBottom: 14 }}>Track your ads, proofs and invoices</T>
      {liveCount ? (
        <Animated.View entering={FadeInDown}>
          <Tap onPress={() => router.push('/track')} style={{ backgroundColor: C.ink, borderRadius: R.lg, padding: 16, marginBottom: 14, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: '#22301A', alignItems: 'center', justifyContent: 'center' }}><Radio size={20} color={C.green} /></View>
            <View style={{ flex: 1 }}>
              <T v="title" c={C.white}>{liveCount} vehicle{liveCount > 1 ? 's' : ''} on the road now</T>
              <T v="caption" c={C.mutedDark}>Track all of them live on one map</T>
            </View>
            <PulseDot size={9} />
          </Tap>
        </Animated.View>
      ) : null}
      <Segmented options={[{ key: 'upcoming', label: 'Upcoming' }, { key: 'live', label: 'Live' }, { key: 'done', label: 'Completed' }]} value={tab} onChange={setTab} />
      <View style={{ gap: 10, marginTop: 14 }}>
        {list.length ? list.map((b, i) => <BookingCard key={b.id} b={b} i={i} />) : <T v="body" c={C.muted} center style={{ marginTop: 30 }}>Nothing here yet.</T>}
      </View>
      <T v="caption" c={C.muted} center style={{ marginTop: 18 }}>Total spent this year: {inr(bookings.reduce((s, b) => s + b.amount, 0))}</T>
    </Screen>
  );
}
