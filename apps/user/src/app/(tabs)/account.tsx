import React from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Backpack, Bell, Building2, ChevronRight, FileText, Headphones, LogOut, Megaphone, ShieldCheck } from 'lucide-react-native';
import { inr, REFERRAL } from '@sisdial/core';
import { C, DotGrid, F, R, Screen, T, Tap, Toggle, shadow } from '@sisdial/ui';
import { useApp } from '../../store';

export default function Account() {
  const { profile, referrer, set } = useApp();
  const items = [
    [Building2, 'Business details', profile.gstin ? `GSTIN ${profile.gstin}` : 'Add GSTIN for GST invoices', '/profile'],
    [Backpack, 'Backpack billboards', 'Walking LED billboards for events', '/backpacks'],
    [Bell, 'Notifications', '4 new', '/notifications'],
    [Headphones, 'Help & support', 'WhatsApp, call, FAQs', '/support'],
    [FileText, 'Terms, Privacy & Refund Policy', 'On sisdial.com', '/support'],
  ] as const;
  return (
    <Screen>
      <Animated.View entering={FadeInDown.springify()} style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <View style={{ width: 62, height: 62, borderRadius: 31, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center' }}>
          <T style={{ fontFamily: F.display, fontSize: 24, color: C.green }}>{profile.name.slice(0, 1)}</T>
        </View>
        <View style={{ flex: 1 }}>
          <T v="h2">{profile.name}</T>
          <T v="small" c={C.muted}>{profile.business} · {profile.city}</T>
        </View>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(120).springify()} style={[{ marginTop: 18, borderRadius: R.xl, backgroundColor: C.ink, padding: 18, overflow: 'hidden' }, shadow(2)]}>
        <DotGrid opacity={0.1} />
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: C.green, alignItems: 'center', justifyContent: 'center' }}><Megaphone size={21} color={C.ink} /></View>
          <View style={{ flex: 1 }}>
            <T v="h3" c={C.white}>Earn with Sisdial</T>
            <T v="caption" c={C.mutedDark}>Refer businesses, earn on every booking</T>
          </View>
          <Toggle value={referrer} onChange={(v) => { set({ referrer: v }); if (v) setTimeout(() => router.push('/referrals'), 350); }} dark />
        </View>
        {referrer ? (
          <Tap onPress={() => router.push('/referrals')} style={{ marginTop: 14, flexDirection: 'row', alignItems: 'center', backgroundColor: C.ink3, borderRadius: R.md, padding: 12, gap: 10 }}>
            <View style={{ flex: 1 }}>
              <T v="caption" c={C.mutedDark}>Your code</T>
              <T style={{ fontFamily: F.display, fontSize: 17, color: C.green, letterSpacing: 1.5 }}>{REFERRAL.code}</T>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <T v="caption" c={C.mutedDark}>Earned</T>
              <T v="title" c={C.white}>{inr(REFERRAL.earned)}</T>
            </View>
            <ChevronRight size={18} color={C.mutedDark} />
          </Tap>
        ) : null}
      </Animated.View>

      <View style={[{ marginTop: 16, backgroundColor: C.card, borderRadius: R.lg, borderWidth: 1, borderColor: C.line }, shadow(1)]}>
        {items.map(([I, l, s, to], i) => (
          <Animated.View key={l} entering={FadeInDown.delay(200 + i * 60)}>
            <Tap onPress={() => router.push(to)} scaleTo={0.98} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderTopWidth: i ? 1 : 0, borderColor: C.line }}>
              <View style={{ width: 38, height: 38, borderRadius: 12, backgroundColor: C.paper, alignItems: 'center', justifyContent: 'center' }}><I size={18} color={C.ink} /></View>
              <View style={{ flex: 1 }}>
                <T v="title">{l}</T>
                <T v="caption" c={C.muted}>{s}</T>
              </View>
              <ChevronRight size={18} color={C.muted} />
            </Tap>
          </Animated.View>
        ))}
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, justifyContent: 'center', marginTop: 18 }}>
        <ShieldCheck size={14} color={C.muted} />
        <T v="caption" c={C.muted}>Sisdial Group · v0.1 demo</T>
      </View>
      <Tap onPress={() => { set({ onboarded: false }); router.replace('/'); }} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 14, padding: 12 }}>
        <LogOut size={16} color={C.red} />
        <T v="title" c={C.red}>Log out (restart demo)</T>
      </Tap>
    </Screen>
  );
}
