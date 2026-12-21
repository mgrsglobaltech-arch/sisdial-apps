import React, { useState } from 'react';
import { View } from 'react-native';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';
import { Check, Download, FileVideo, HardDriveDownload } from 'lucide-react-native';
import { TODAY_ADS } from '@sisdial/core';
import { Button, C, R, Ring, Screen, Segmented, T, Tap, shadow, useToast } from '@sisdial/ui';

function Dl({ auto }: { auto: number }) {
  const [p, setP] = useState<number | null>(null);
  React.useEffect(() => { if (auto) go(); }, [auto]);
  function go() {
    setP(0);
    const t = setInterval(() => setP((x) => { const n = Math.min(1, (x ?? 0) + 0.12); if (n >= 1) clearInterval(t); return n; }), 90);
  }
  if (p === null) return <Tap onPress={go} style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center' }}><Download size={18} color={C.green} /></Tap>;
  if (p < 1) return <Ring progress={p} size={42} stroke={4}><T v="caption" style={{ fontSize: 9 }}>{Math.round(p * 100)}</T></Ring>;
  return <Animated.View entering={ZoomIn.springify()} style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: C.green, alignItems: 'center', justifyContent: 'center' }}><Check size={18} color={C.ink} strokeWidth={3} /></Animated.View>;
}

export default function Files() {
  const toast = useToast();
  const [day, setDay] = useState<'today' | 'tomorrow'>('today');
  const [all, setAll] = useState(0);
  const list = TODAY_ADS.filter((a) => a.status === 'approved').slice(0, day === 'today' ? 10 : 3);
  return (
    <Screen>
      <T v="h1">Ad files</T>
      <T v="small" c={C.muted} style={{ marginBottom: 14 }}>Save to the phone, then load them into the LED screen’s controller app</T>
      <Segmented options={[{ key: 'today', label: 'Today' }, { key: 'tomorrow', label: 'Tomorrow' }]} value={day} onChange={setDay} />
      <View style={{ marginTop: 14 }}>
        {list.map((a, i) => (
          <Animated.View key={day + a.id} entering={FadeInDown.delay(i * 60).springify()} style={[{ flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.card, borderRadius: R.lg, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: C.line }, shadow(1)]}>
            <View style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: C.paper, alignItems: 'center', justifyContent: 'center' }}><FileVideo size={20} color={C.ink} /></View>
            <View style={{ flex: 1 }}>
              <T v="title" numberOfLines={1}>{a.file}</T>
              <T v="caption" c={C.muted}>{a.customer} · {a.size} · 30 s</T>
            </View>
            <Dl auto={all} />
          </Animated.View>
        ))}
      </View>
      <Button title="Download all" kind="dark" icon={<HardDriveDownload size={18} color={C.green} />} onPress={() => { setAll(Date.now()); toast('Downloading all files'); }} />
    </Screen>
  );
}
