import React, { useState } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import Animated, { Easing, FadeIn, FadeInDown, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { Building2, CreditCard, Lock, ShieldCheck, Smartphone } from 'lucide-react-native';
import { cartTotals, inr } from '@sisdial/core';
import { Button, C, DotGrid, F, Header, R, Screen, T, Tap, shadow } from '@sisdial/ui';
import { useApp } from '../store';
import { Bill } from './cart';

function Spinner() {
  const r = useSharedValue(0);
  React.useEffect(() => { r.value = withRepeat(withTiming(1, { duration: 900, easing: Easing.linear }), -1); }, []);
  const a = useAnimatedStyle(() => ({ transform: [{ rotate: `${r.value * 360}deg` }] }));
  return <Animated.View style={[{ width: 74, height: 74, borderRadius: 37, borderWidth: 5, borderColor: '#2A2F36', borderTopColor: C.green }, a]} />;
}

export default function Checkout() {
  const { cart, coupon, useWallet, wallet, placeOrder } = useApp();
  const t = cartTotals(cart, { coupon, useWallet, walletAvailable: wallet });
  const [method, setMethod] = useState('upi');
  const [app, setApp] = useState('Google Pay');
  const [busy, setBusy] = useState(false);

  const pay = () => {
    setBusy(true);
    setTimeout(() => { placeOrder(); if (useWallet) useApp.getState().set({ wallet: wallet - t.wallet }); router.replace('/success'); }, 2400);
  };

  return (
    <View style={{ flex: 1 }}>
      <Screen
        header={<Header title="Payment" sub="Secure checkout · Razorpay (demo)" />}
        footer={<Button title={`Pay ${inr(t.total)}`} shine onPress={pay} icon={<Lock size={17} color={C.ink} />} />}
      >
        <Animated.View entering={FadeInDown} style={{ backgroundColor: C.ink, borderRadius: R.lg, padding: 18, overflow: 'hidden' }}>
          <DotGrid opacity={0.1} />
          <T v="label" c={C.mutedDark}>Amount to pay</T>
          <T style={{ fontFamily: F.display, fontSize: 36, lineHeight: 42, color: C.white, letterSpacing: -1, marginTop: 4 }}>{inr(t.total)}</T>
          <T v="caption" c={C.mutedDark}>{cart.length} booking{cart.length > 1 ? 's' : ''} · incl. {inr(t.gst)} GST · GST invoice by email & in app</T>
        </Animated.View>

        <T v="h3" style={{ marginTop: 20, marginBottom: 10 }}>Pay with</T>
        {([['upi', 'UPI', Smartphone, 'Google Pay, PhonePe, Paytm, BHIM'], ['card', 'Debit / credit card', CreditCard, 'Visa, Mastercard, RuPay'], ['nb', 'Net banking', Building2, 'All major banks']] as const).map(([k, l, I, s], i) => {
          const on = method === k;
          return (
            <Animated.View key={k} entering={FadeInDown.delay(i * 70)}>
              <Tap onPress={() => setMethod(k)} style={[{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, marginBottom: 10, borderRadius: R.lg, backgroundColor: C.card, borderWidth: 1.5, borderColor: on ? C.green : C.line }, on && shadow(2, '#4A7A1E')]}>
                <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: on ? C.green : C.paper, alignItems: 'center', justifyContent: 'center' }}><I size={19} color={C.ink} /></View>
                <View style={{ flex: 1 }}>
                  <T v="title">{l}</T>
                  <T v="caption" c={C.muted}>{s}</T>
                </View>
                <View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: on ? C.green : C.line, alignItems: 'center', justifyContent: 'center' }}>
                  {on ? <Animated.View entering={FadeIn} style={{ width: 11, height: 11, borderRadius: 6, backgroundColor: C.green }} /> : null}
                </View>
              </Tap>
              {on && k === 'upi' ? (
                <Animated.View entering={FadeInDown} style={{ flexDirection: 'row', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
                  {['Google Pay', 'PhonePe', 'Paytm', 'BHIM'].map((a) => (
                    <Tap key={a} onPress={() => setApp(a)} style={{ paddingHorizontal: 14, paddingVertical: 9, borderRadius: 99, backgroundColor: app === a ? C.ink : C.card, borderWidth: 1, borderColor: app === a ? C.ink : C.line }}>
                      <T v="caption" c={app === a ? C.white : C.ink} style={{ fontFamily: F.bodySemi }}>{a}</T>
                    </Tap>
                  ))}
                </Animated.View>
              ) : null}
            </Animated.View>
          );
        })}

        <T v="h3" style={{ marginTop: 10, marginBottom: 10 }}>Bill details</T>
        <Bill />
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, justifyContent: 'center', marginTop: 16 }}>
          <ShieldCheck size={15} color={C.muted} />
          <T v="caption" c={C.muted}>Payments go to Sisdial Group. Cards are never stored.</T>
        </View>
      </Screen>
      {busy ? (
        <Animated.View entering={FadeIn.duration(200)} style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(13,15,18,0.94)', alignItems: 'center', justifyContent: 'center', gap: 22, zIndex: 80 } as object}>
          <Spinner />
          <T v="h2" c={C.white}>Waiting for {method === 'upi' ? app : 'your bank'}…</T>
          <T v="body" c={C.mutedDark}>Holding your slots for 10 minutes</T>
        </Animated.View>
      ) : null}
    </View>
  );
}
