import React, { useState } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import Animated, { FadeInDown, FadeOutLeft, LinearTransition, ZoomIn } from 'react-native-reanimated';
import { BadgePercent, MapPin, Plus, Trash2, Wallet } from 'lucide-react-native';
import { COUPONS, cartTotals, cityById, inr, rangeLabel, vehicleById } from '@sisdial/core';
import { Button, C, CountUp, Divider, F, Field, Header, ProductPill, R, Screen, T, Tap, Toggle, shadow, useToast } from '@sisdial/ui';
import { useApp } from '../store';

export function Bill({ dark }: { dark?: boolean }) {
  const { cart, coupon, useWallet, wallet } = useApp();
  const t = cartTotals(cart, { coupon, useWallet, walletAvailable: wallet });
  const rows: [string, number, string?][] = [
    ['Ad bookings', t.subtotal],
    ...(t.design ? [['Design fee', t.design] as [string, number]] : []),
    ...(t.discount ? [[`Coupon ${coupon}`, -t.discount, C.greenDark] as [string, number, string]] : []),
    ['GST 18%', t.gst],
    ...(t.wallet ? [['Paid from wallet', -t.wallet, C.greenDark] as [string, number, string]] : []),
  ];
  return (
    <View style={[{ backgroundColor: C.card, borderRadius: R.lg, padding: 16, borderWidth: 1, borderColor: C.line }, shadow(1)]}>
      {rows.map(([l, v, c]) => (
        <Animated.View key={l} layout={LinearTransition} entering={FadeInDown} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 }}>
          <T v="body" c={C.muted}>{l}</T>
          <T v="bodyMed" c={c ?? C.ink}>{v < 0 ? `− ${inr(-v)}` : inr(v)}</T>
        </Animated.View>
      ))}
      <Divider style={{ marginVertical: 8 }} />
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <T v="h3">To pay</T>
        <CountUp to={t.total} format={(n) => inr(Math.round(n))} v="num" style={{ fontSize: 22 }} />
      </View>
      {t.savings ? <T v="caption" c={C.greenDark} style={{ marginTop: 4 }}>You save {inr(t.savings + t.discount)} on this order</T> : null}
    </View>
  );
}

export default function Cart() {
  const toast = useToast();
  const { cart, removeFromCart, coupon, set, useWallet, wallet } = useApp();
  const [code, setCode] = useState(coupon ?? '');
  const t = cartTotals(cart, { coupon, useWallet, walletAvailable: wallet });

  const apply = () => {
    const c = code.trim().toUpperCase();
    if (COUPONS[c]) { set({ coupon: c }); toast(`${c} applied · ${COUPONS[c].label}`, <BadgePercent size={16} color={C.green} />); }
    else toast('That coupon is not valid', <BadgePercent size={16} color={C.red} />);
  };

  return (
    <Screen
      header={<Header title="Your cart" sub={`${cart.length} location${cart.length === 1 ? '' : 's'}`} />}
      footer={
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <View style={{ flex: 1 }}>
            <T v="caption" c={C.muted}>Total incl. GST</T>
            <CountUp to={t.total} format={(n) => inr(Math.round(n))} v="num" style={{ fontSize: 22 }} />
          </View>
          <Button title="Add ad creative" full={false} disabled={!cart.length} onPress={() => router.push('/creative')} />
        </View>
      }
    >
      {cart.length === 0 ? (
        <Animated.View entering={FadeInDown} style={{ alignItems: 'center', paddingVertical: 60, gap: 12 }}>
          <T v="h2">Your cart is empty</T>
          <T v="body" c={C.muted} center>Select vehicles on the map and add an ad type.</T>
          <Button title="Explore the map" full={false} onPress={() => router.replace('/(tabs)/home')} />
        </Animated.View>
      ) : null}
      <View style={{ gap: 10 }}>
        {cart.map((c, i) => {
          const v = vehicleById(c.vehicleId);
          return (
            <Animated.View key={c.id} entering={FadeInDown.delay(i * 80).springify()} exiting={FadeOutLeft.duration(220)} layout={LinearTransition.springify()}>
              <View style={[{ backgroundColor: C.card, borderRadius: R.lg, padding: 14, borderWidth: 1, borderColor: C.line, flexDirection: 'row', gap: 12 }, shadow(1)]}>
                <View style={{ width: 50, height: 50, borderRadius: 14, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center' }}>
                  <MapPin size={20} color={C.green} />
                </View>
                <View style={{ flex: 1, gap: 3 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                    <T v="title">{v.name}</T>
                    <Tap onPress={() => removeFromCart(c.id)} style={{ padding: 4 }}><Trash2 size={17} color={C.muted} /></Tap>
                  </View>
                  <T v="caption" c={C.muted}>{cityById(v.cityId).name} · {rangeLabel(c.start, c.end)} · {c.days}{c.bonusDays ? `+${c.bonusDays}` : ''} {c.days === 1 ? 'day' : 'days'}</T>
                  <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 }}>
                    <ProductPill product={c.product} />
                    <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6 }}>
                      {c.mrp ? <T v="caption" c={C.muted} style={{ textDecorationLine: 'line-through' }}>{inr(c.mrp)}</T> : null}
                      <T v="title" style={{ fontFamily: F.display }}>{inr(c.price)}</T>
                    </View>
                  </View>
                </View>
              </View>
            </Animated.View>
          );
        })}
      </View>
      {cart.length ? (
        <Tap onPress={() => router.replace('/(tabs)/home')} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, padding: 14, marginTop: 10, borderRadius: R.lg, borderWidth: 1.5, borderStyle: 'dashed', borderColor: '#CFCBBE' }}>
          <Plus size={17} color={C.greenDark} />
          <T v="title" c={C.greenDark}>Add another location</T>
        </Tap>
      ) : null}

      {cart.length ? (
        <>
          <T v="h3" style={{ marginTop: 22, marginBottom: 10 }}>Offers</T>
          <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-end' }}>
            <Field value={code} onChangeText={(x) => setCode(x.toUpperCase())} placeholder="Coupon code" style={{ flex: 1 }} />
            <Button title={coupon ? 'Applied' : 'Apply'} kind={coupon ? 'outline' : 'dark'} full={false} onPress={apply} style={{ height: 52 }} />
          </View>
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
            {Object.entries(COUPONS).map(([k, c]) => (
              <Tap key={k} onPress={() => { setCode(k); set({ coupon: k }); toast(`${k} applied`, <BadgePercent size={16} color={C.green} />); }} style={{ borderRadius: R.md, paddingHorizontal: 10, paddingVertical: 8, backgroundColor: coupon === k ? C.greenSoft : C.card, borderWidth: 1, borderColor: coupon === k ? C.green : C.line }}>
                <T v="caption" style={{ fontFamily: F.bodySemi }}>{k}</T>
                <T v="caption" c={C.muted}>{c.label}</T>
              </Tap>
            ))}
          </View>

          <View style={[{ marginTop: 14, flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.ink, borderRadius: R.lg, padding: 14 }]}>
            <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: '#22301A', alignItems: 'center', justifyContent: 'center' }}><Wallet size={19} color={C.green} /></View>
            <View style={{ flex: 1 }}>
              <T v="title" c={C.white}>Use wallet balance</T>
              <T v="caption" c={C.mutedDark}>{inr(wallet)} available · valid 3 months</T>
            </View>
            <Toggle value={useWallet} onChange={(x) => set({ useWallet: x })} dark />
          </View>

          <T v="h3" style={{ marginTop: 22, marginBottom: 10 }}>Bill</T>
          <Bill />
        </>
      ) : null}
    </Screen>
  );
}
