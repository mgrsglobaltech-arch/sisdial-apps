import React, { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { FadeInDown, useAnimatedStyle, useSharedValue, withDelay, withSpring } from 'react-native-reanimated';
import { BadgeCheck, Copy, Link2, Share2, Users } from 'lucide-react-native';
import { REFERRAL, inr } from '@sisdial/core';
import { C, CountUp, DotGrid, F, Header, ProductPill, R, Screen, T, Tap, shadow, useToast } from '@sisdial/ui';

function Bar({ v, max, i, label }: { v: number; max: number; i: number; label: string }) {
  const h = useSharedValue(0);
  useEffect(() => { h.value = withDelay(300 + i * 90, withSpring(v / max, { damping: 13 })); }, []);
  const a = useAnimatedStyle(() => ({ height: `${h.value * 100}%` as `${number}%` }));
  const last = i === 5;
  return (
    <View style={{ flex: 1, alignItems: 'center', gap: 6 }}>
      <View style={{ height: 110, width: '70%', justifyContent: 'flex-end' }}>
        <Animated.View style={[{ borderRadius: 8, backgroundColor: last ? C.green : '#2E343B' }, a]} />
      </View>
      <T v="caption" c={last ? C.white : C.mutedDark}>{label}</T>
    </View>
  );
}

export default function Referrals() {
  const toast = useToast();
  const max = Math.max(...REFERRAL.monthly);
  return (
    <Screen header={<Header title="Earn with Sisdial" sub="Referral & influencer programme" />}>
      <Animated.View entering={FadeInDown.springify()} style={[{ backgroundColor: C.ink, borderRadius: R.xl, padding: 18, overflow: 'hidden' }, shadow(3)]}>
        <DotGrid opacity={0.1} />
        <T v="label" c={C.mutedDark}>Your referral code</T>
        <T style={{ fontFamily: F.display, fontSize: 34, color: C.green, letterSpacing: 3, marginTop: 6, textShadowColor: C.green, textShadowRadius: 12 }}>{REFERRAL.code}</T>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 }}>
          <Link2 size={13} color={C.mutedDark} />
          <T v="caption" c={C.mutedDark}>{REFERRAL.link.replace('https://', '')}</T>
        </View>
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 16 }}>
          <Tap onPress={() => toast('Code copied')} style={{ flex: 1, height: 44, borderRadius: 22, backgroundColor: C.ink3, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            <Copy size={16} color={C.white} /><T v="title" c={C.white}>Copy</T>
          </Tap>
          <Tap onPress={() => toast('Share sheet opened')} style={{ flex: 1, height: 44, borderRadius: 22, backgroundColor: C.green, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            <Share2 size={16} color={C.ink} /><T v="title">Share link</T>
          </Tap>
        </View>
      </Animated.View>

      <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
        {([['Leads', REFERRAL.leads, false], ['Bookings', REFERRAL.bookings, false], ['Earned', REFERRAL.earned, true]] as const).map(([l, v, money], i) => (
          <Animated.View key={l} entering={FadeInDown.delay(100 + i * 80)} style={[{ flex: 1, backgroundColor: C.card, borderRadius: R.lg, padding: 12, borderWidth: 1, borderColor: C.line }, shadow(1)]}>
            <T v="caption" c={C.muted}>{l}</T>
            <CountUp to={v} format={(n) => (money ? inr(Math.round(n)) : String(Math.round(n)))} style={{ marginTop: 4 }} />
          </Animated.View>
        ))}
      </View>

      <Animated.View entering={FadeInDown.delay(250)} style={{ marginTop: 14, backgroundColor: C.ink, borderRadius: R.lg, padding: 16 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <T v="title" c={C.white}>Monthly earnings</T>
          <T v="caption" c={C.green}>{inr(REFERRAL.pending)} pending</T>
        </View>
        <View style={{ flexDirection: 'row', marginTop: 14 }}>
          {REFERRAL.monthly.map((v, i) => <Bar key={i} v={v} max={max} i={i} label={['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][i]} />)}
        </View>
      </Animated.View>

      <T v="h3" style={{ marginTop: 22, marginBottom: 10 }}>How you earn</T>
      <View style={[{ backgroundColor: C.card, borderRadius: R.lg, padding: 16, borderWidth: 1, borderColor: C.line, gap: 12 }, shadow(1)]}>
        {[
          ['1', 'Share your code or link', 'With shops, brands and friends'],
          ['2', 'They book any product', 'Vehicle ads, classifieds or 3D backpacks'],
          ['3', 'You earn a margin', '₹500 – ₹1,000 on top of Sisdial’s price, paid after the run'],
        ].map(([n, t, s]) => (
          <View key={n} style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
            <View style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: C.greenSoft, alignItems: 'center', justifyContent: 'center' }}><T v="title" c={C.greenDark}>{n}</T></View>
            <View style={{ flex: 1 }}><T v="title">{t}</T><T v="caption" c={C.muted}>{s}</T></View>
          </View>
        ))}
      </View>

      <T v="h3" style={{ marginTop: 22, marginBottom: 10 }}>Your referrals</T>
      {REFERRAL.history.map((r, i) => (
        <Animated.View key={r.id} entering={FadeInDown.delay(i * 70)} style={[{ backgroundColor: C.card, borderRadius: R.lg, padding: 14, borderWidth: 1, borderColor: C.line, flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 8 }, shadow(1)]}>
          <View style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: C.paper, alignItems: 'center', justifyContent: 'center' }}><Users size={17} color={C.ink} /></View>
          <View style={{ flex: 1, gap: 4 }}>
            <T v="title">{r.name}</T>
            <ProductPill product={r.product} />
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <T v="title" c={C.greenDark}>+{inr(r.margin)}</T>
            <T v="caption" c={r.status === 'paid' ? C.greenDark : C.amber}>{r.status === 'paid' ? 'Paid' : 'After run'}</T>
          </View>
        </Animated.View>
      ))}

      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 8, backgroundColor: C.greenSoft, borderRadius: R.md, padding: 12 }}>
        <BadgeCheck size={18} color={C.greenDark} />
        <T v="small" c={C.greenDark} style={{ flex: 1 }}>KYC approved · payouts to HDFC •••• 4821</T>
      </View>
    </Screen>
  );
}
