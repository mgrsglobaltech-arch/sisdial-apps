import React, { useState } from 'react';
import { View } from 'react-native';
import Animated, { FadeInDown, FadeInRight } from 'react-native-reanimated';
import { ArrowDownLeft, ArrowUpRight, Clock3, Gift, Plus } from 'lucide-react-native';
import { TODAY, WALLET, daysBetween, dayLabel, inr } from '@sisdial/core';
import { Button, C, CountUp, DotGrid, F, Field, R, Screen, Sheet, Shine, T, Tap, glow, shadow, useToast, Mark } from '@sisdial/ui';
import { useApp } from '../../store';

export default function WalletScreen() {
  const toast = useToast();
  const { wallet, set } = useApp();
  const [add, setAdd] = useState(false);
  const [amt, setAmt] = useState('2000');
  const expiring = WALLET.filter((w) => w.expires && w.amount > 0).sort((a, b) => (a.expires! < b.expires! ? -1 : 1));
  return (
    <Screen>
      <T v="h1">Wallet</T>
      <T v="small" c={C.muted} style={{ marginBottom: 14 }}>Credits are valid for 3 months on any city or ad type</T>

      <Animated.View entering={FadeInDown.springify()} style={[{ borderRadius: R.xl, backgroundColor: C.ink, padding: 20, overflow: 'hidden', minHeight: 190 }, shadow(3)]}>
        <DotGrid opacity={0.1} />
        <View style={[{ position: 'absolute', right: -60, top: -60, width: 200, height: 200, borderRadius: 100, backgroundColor: C.green, opacity: 0.14 }]} />
        <Shine color="rgba(255,255,255,0.12)" width={80} duration={3200} />
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <T v="label" c={C.mutedDark}>Sisdial balance</T>
          <Mark size={22} />
        </View>
        <CountUp to={wallet} format={(n) => inr(Math.round(n))} style={{ fontFamily: F.display, fontSize: 42, lineHeight: 48, color: C.white, letterSpacing: -1.5, marginTop: 14 }} />
        <T v="caption" c={C.mutedDark}>Next expiry: {expiring[0] ? `${inr(expiring[0].amount)} on ${dayLabel(expiring[0].expires!)}` : '—'}</T>
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 18 }}>
          <Tap onPress={() => setAdd(true)} style={[{ flex: 1, height: 46, borderRadius: 23, backgroundColor: C.green, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 }, glow(C.green, 10)]}>
            <Plus size={18} color={C.ink} />
            <T v="title">Add money</T>
          </Tap>
        </View>
      </Animated.View>

      <Animated.View entering={FadeInRight.delay(200).springify()} style={{ marginTop: 14, flexDirection: 'row', gap: 12, alignItems: 'center', backgroundColor: C.greenSoft, borderRadius: R.lg, padding: 14, borderWidth: 1, borderColor: '#D5E8B5' }}>
        <View style={{ width: 42, height: 42, borderRadius: 14, backgroundColor: C.green, alignItems: 'center', justifyContent: 'center' }}><Gift size={20} color={C.ink} /></View>
        <View style={{ flex: 1 }}>
          <T v="title" c={C.greenDark}>Book 10 Shared ads, get 2 free</T>
          <T v="caption" c={C.greenDark}>Visakhapatnam · offer ends 31 Jan</T>
        </View>
      </Animated.View>

      {expiring.length ? (
        <>
          <T v="h3" style={{ marginTop: 22, marginBottom: 10 }}>Expiring credits</T>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            {expiring.map((e, i) => {
              const left = daysBetween(TODAY, e.expires!) - 1;
              return (
                <Animated.View key={e.id} entering={FadeInDown.delay(i * 80)} style={[{ flex: 1, backgroundColor: C.card, borderRadius: R.lg, padding: 12, borderWidth: 1, borderColor: left < 60 ? '#F1D9A0' : C.line }, shadow(1)]}>
                  <Clock3 size={16} color={left < 60 ? C.amber : C.muted} />
                  <T v="num" style={{ marginTop: 6 }}>{inr(e.amount)}</T>
                  <T v="caption" c={C.muted}>{left} days left</T>
                </Animated.View>
              );
            })}
          </View>
        </>
      ) : null}

      <T v="h3" style={{ marginTop: 22, marginBottom: 10 }}>History</T>
      <View style={[{ backgroundColor: C.card, borderRadius: R.lg, borderWidth: 1, borderColor: C.line }, shadow(1)]}>
        {WALLET.map((w, i) => (
          <Animated.View key={w.id} entering={FadeInDown.delay(i * 60)} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderTopWidth: i ? 1 : 0, borderColor: C.line }}>
            <View style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: w.amount > 0 ? C.greenSoft : '#F1EFE8', alignItems: 'center', justifyContent: 'center' }}>
              {w.amount > 0 ? <ArrowDownLeft size={18} color={C.greenDark} /> : <ArrowUpRight size={18} color={C.muted} />}
            </View>
            <View style={{ flex: 1 }}>
              <T v="bodyMed">{w.label}</T>
              <T v="caption" c={C.muted}>{dayLabel(w.date)}{w.expires ? ` · expires ${dayLabel(w.expires)}` : ''}</T>
            </View>
            <T v="title" c={w.amount > 0 ? C.greenDark : C.ink}>{w.amount > 0 ? '+' : '−'}{inr(Math.abs(w.amount))}</T>
          </Animated.View>
        ))}
      </View>

      <Sheet visible={add} onClose={() => setAdd(false)}>
        <View style={{ paddingHorizontal: 20, gap: 14 }}>
          <T v="h2">Add money</T>
          <Field value={amt} onChangeText={(t) => setAmt(t.replace(/\D/g, ''))} prefix="₹" keyboardType="number-pad" />
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {['1000', '2000', '5000', '10000'].map((a) => (
              <Tap key={a} onPress={() => setAmt(a)} style={{ flex: 1, paddingVertical: 10, borderRadius: R.md, alignItems: 'center', backgroundColor: amt === a ? C.ink : C.card, borderWidth: 1, borderColor: amt === a ? C.ink : C.line }}>
                <T v="title" c={amt === a ? C.white : C.ink} style={{ fontSize: 13 }}>{inr(+a)}</T>
              </Tap>
            ))}
          </View>
          <T v="caption" c={C.muted}>Valid for 3 months. Wallet money can’t be withdrawn as cash.</T>
          <Button title={`Add ${inr(+amt || 0)}`} disabled={!+amt} onPress={() => { set({ wallet: wallet + +amt }); setAdd(false); toast(`${inr(+amt)} added to wallet`); }} />
        </View>
      </Sheet>
    </Screen>
  );
}
