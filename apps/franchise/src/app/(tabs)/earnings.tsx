import React from 'react';
import { View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { CheckCircle2, Clock, Download } from 'lucide-react-native';
import { EARNINGS, dayLabel, inr } from '@sisdial/core';
import { Button, C, CountUp, DotGrid, F, R, Ring, Screen, T, shadow, useToast } from '@sisdial/ui';

export default function Earnings() {
  const toast = useToast();
  return (
    <Screen>
      <T v="h1">Earnings</T>
      <T v="small" c={C.muted} style={{ marginBottom: 14 }}>FOFO · 70% of completed, proof-verified days · paid weekly</T>
      <Animated.View entering={FadeInDown.springify()} style={[{ backgroundColor: C.ink, borderRadius: R.xl, padding: 18, overflow: 'hidden', flexDirection: 'row', alignItems: 'center', gap: 16 }, shadow(3)]}>
        <DotGrid opacity={0.1} />
        <Ring progress={0.7} size={96} stroke={9} track="#2C3037">
          <T style={{ fontFamily: F.display, fontSize: 22, color: C.white }}>70%</T>
          <T v="caption" c={C.mutedDark}>your share</T>
        </Ring>
        <View style={{ flex: 1 }}>
          <T v="caption" c={C.mutedDark}>Scheduled payout</T>
          <CountUp to={EARNINGS.pendingPayout} format={(n) => inr(Math.round(n))} style={{ fontFamily: F.display, fontSize: 30, lineHeight: 36, color: C.white }} />
          <T v="caption" c={C.green}>Razorpay Route · {dayLabel(EARNINGS.nextPayout)}</T>
        </View>
      </Animated.View>
      <T v="h3" style={{ marginTop: 22, marginBottom: 10 }}>Weekly statements</T>
      <View style={[{ backgroundColor: C.card, borderRadius: R.lg, borderWidth: 1, borderColor: C.line }, shadow(1)]}>
        {EARNINGS.statements.map((s, i) => (
          <Animated.View key={s.id} entering={FadeInDown.delay(i * 70)} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderTopWidth: i ? 1 : 0, borderColor: C.line }}>
            {s.status === 'paid' ? <CheckCircle2 size={20} color={C.greenDark} /> : <Clock size={20} color={C.amber} />}
            <View style={{ flex: 1 }}>
              <T v="title">{s.period}</T>
              <T v="caption" c={C.muted}>{s.id} · gross {inr(s.gross)}</T>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <T v="title">{inr(s.share)}</T>
              <T v="caption" c={s.status === 'paid' ? C.greenDark : C.amber}>{s.status === 'paid' ? 'Paid' : 'Scheduled'}</T>
            </View>
          </Animated.View>
        ))}
      </View>
      <View style={{ marginTop: 12, backgroundColor: C.amberSoft, padding: 12, borderRadius: R.md }}>
        <T v="small" c="#8A5B00">Days without a proof video or marked as breakdown are held and not paid until resolved.</T>
      </View>
      <Button title="Download statement (CSV)" kind="outline" style={{ marginTop: 14 }} icon={<Download size={17} color={C.ink} />} onPress={() => toast('Statement downloaded')} />
    </Screen>
  );
}
