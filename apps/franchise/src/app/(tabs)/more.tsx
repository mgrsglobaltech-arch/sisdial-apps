import React from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { AlertTriangle, Backpack, ChevronRight, FileVideo, IdCard, LogOut, Users } from 'lucide-react-native';
import { FRANCHISEE } from '@sisdial/core';
import { C, R, Screen, T, Tap, shadow } from '@sisdial/ui';

export default function More() {
  const items = [
    [Users, 'Drivers', 'Add, assign and remove drivers', '/drivers'],
    [FileVideo, 'Ad files', 'Download approved creatives', '/files'],
    [AlertTriangle, 'Report breakdown', 'Mark a vehicle-day as breakdown', '/breakdown'],
    [Backpack, 'Backpack rental', 'Order 3D backpack billboards', '/backpacks'],
    [IdCard, 'KYC & bank', `PAN, bank, GSTIN · ${FRANCHISEE.kyc.status}`, '/kyc'],
  ] as const;
  return (
    <Screen>
      <T v="h1">More</T>
      <T v="small" c={C.muted} style={{ marginBottom: 14 }}>{FRANCHISEE.name} · {FRANCHISEE.owner}</T>
      <View style={[{ backgroundColor: C.card, borderRadius: R.lg, borderWidth: 1, borderColor: C.line }, shadow(1)]}>
        {items.map(([I, l, s, to], i) => (
          <Animated.View key={l} entering={FadeInDown.delay(i * 60)}>
            <Tap onPress={() => router.push(to)} scaleTo={0.98} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderTopWidth: i ? 1 : 0, borderColor: C.line }}>
              <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: i === 2 ? C.redSoft : C.paper, alignItems: 'center', justifyContent: 'center' }}><I size={19} color={i === 2 ? C.red : C.ink} /></View>
              <View style={{ flex: 1 }}><T v="title">{l}</T><T v="caption" c={C.muted}>{s}</T></View>
              <ChevronRight size={18} color={C.muted} />
            </Tap>
          </Animated.View>
        ))}
      </View>
      <Tap onPress={() => router.replace('/')} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 20, padding: 12 }}>
        <LogOut size={16} color={C.red} />
        <T v="title" c={C.red}>Log out (restart demo)</T>
      </Tap>
    </Screen>
  );
}
