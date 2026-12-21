import React, { useState } from 'react';
import { View } from 'react-native';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';
import { Check, Download, FileVideo } from 'lucide-react-native';
import { TODAY, TODAY_ADS, rangeLabel, vehicleById } from '@sisdial/core';
import { C, Header, ProductPill, R, Ring, Screen, T, Tap, shadow } from '@sisdial/ui';
import { useF } from '../store';

function Dl({ size }: { size: string }) {
  const [p, setP] = useState<number | null>(null);
  const go = () => {
    setP(0);
    const t = setInterval(() => setP((x) => { const n = Math.min(1, (x ?? 0) + 0.1); if (n >= 1) clearInterval(t); return n; }), 80);
  };
  if (p === null) return <Tap onPress={go} style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center' }}><Download size={17} color={C.green} /></Tap>;
  if (p < 1) return <Ring progress={p} size={40} stroke={4}><T v="caption" style={{ fontSize: 9 }}>{Math.round(p * 100)}</T></Ring>;
  return <Animated.View entering={ZoomIn.springify()} style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: C.green, alignItems: 'center', justifyContent: 'center' }}><Check size={18} color={C.ink} strokeWidth={3} /></Animated.View>;
}

export default function Files() {
  const bookings = useF((s) => s.bookings);
  const live = bookings.filter((b) => b.end >= TODAY && b.creative === 'approved');
  return (
    <Screen header={<Header title="Ad files" sub="Approved creatives to load into the LED controller" />}>
      {live.map((b, i) => {
        const f = TODAY_ADS.find((x) => x.id === b.id);
        return (
          <Animated.View key={b.id} entering={FadeInDown.delay(i * 60).springify()} style={[{ flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.card, borderRadius: R.lg, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: C.line }, shadow(1)]}>
            <View style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: C.paper, alignItems: 'center', justifyContent: 'center' }}><FileVideo size={20} color={C.ink} /></View>
            <View style={{ flex: 1, gap: 3 }}>
              <T v="title" numberOfLines={1}>{b.customer}</T>
              <T v="caption" c={C.muted}>{vehicleById(b.vehicleId).name} · {rangeLabel(b.start, b.end)}</T>
              <ProductPill product={b.product} />
            </View>
            <Dl size={f?.size ?? '12 MB'} />
          </Animated.View>
        );
      })}
    </Screen>
  );
}
