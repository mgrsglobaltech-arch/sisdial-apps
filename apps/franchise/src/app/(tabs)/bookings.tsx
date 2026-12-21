import React, { useState } from 'react';
import { View } from 'react-native';
import Animated, { FadeInDown, LinearTransition } from 'react-native-reanimated';
import { FileCheck2, Palette, Timer } from 'lucide-react-native';
import { FRANCHISEE, TODAY, inr, rangeLabel, vehicleById } from '@sisdial/core';
import { C, ProductPill, R, Screen, Segmented, T, shadow } from '@sisdial/ui';
import { useF } from '../../store';

const CR = { approved: ['Creative approved', C.greenDark, FileCheck2], review: ['Creative in review', C.amber, Timer], design: ['Design in progress', C.blue, Palette], pending: ['Awaiting creative', C.muted, Timer] } as const;

export default function Bookings() {
  const all = useF((s) => s.bookings);
  const [veh, setVeh] = useState<string>('all');
  const list = all.filter((b) => veh === 'all' || b.vehicleId === veh).sort((a, b) => (a.start < b.start ? 1 : -1));
  return (
    <Screen>
      <T v="h1">Bookings</T>
      <T v="small" c={C.muted} style={{ marginBottom: 14 }}>Every ad booked on your vehicles</T>
      <Segmented options={[{ key: 'all', label: 'All' }, ...FRANCHISEE.vehicleIds.map((id) => ({ key: id, label: vehicleById(id).name }))]} value={veh} onChange={setVeh} />
      <View style={{ marginTop: 14, gap: 10 }}>
        {list.map((b, i) => {
          const [label, col, I] = CR[b.creative];
          const live = b.start <= TODAY && b.end >= TODAY;
          return (
            <Animated.View key={b.id} entering={FadeInDown.delay(i * 50).springify()} layout={LinearTransition.springify()} style={[{ backgroundColor: C.card, borderRadius: R.lg, padding: 14, borderWidth: 1, borderColor: live ? C.green : C.line }, shadow(1)]}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <View style={{ flex: 1 }}>
                  <T v="title">{b.customer}</T>
                  <T v="caption" c={C.muted}>{b.id} · {vehicleById(b.vehicleId).name} · {rangeLabel(b.start, b.end)}</T>
                </View>
                <T v="title">{inr(b.amount)}</T>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 10 }}>
                <ProductPill product={b.product} />
                {live ? <View style={{ backgroundColor: C.ink, borderRadius: 99, paddingHorizontal: 8, paddingVertical: 3 }}><T v="caption" c={C.green}>Live</T></View> : null}
                <View style={{ flex: 1 }} />
                <I size={14} color={col} />
                <T v="caption" c={col}>{label}</T>
              </View>
            </Animated.View>
          );
        })}
      </View>
    </Screen>
  );
}
