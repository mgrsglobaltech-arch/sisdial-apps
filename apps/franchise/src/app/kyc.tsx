import React from 'react';
import { View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { BadgeCheck, Building2, CreditCard, FileText } from 'lucide-react-native';
import { FRANCHISEE } from '@sisdial/core';
import { C, Header, R, Screen, T, shadow } from '@sisdial/ui';

export default function Kyc() {
  const k = FRANCHISEE.kyc;
  return (
    <Screen header={<Header title="KYC & bank" />}>
      <Animated.View entering={FadeInDown.springify()} style={{ flexDirection: 'row', gap: 10, alignItems: 'center', backgroundColor: C.greenSoft, borderRadius: R.lg, padding: 16 }}>
        <BadgeCheck size={26} color={C.greenDark} />
        <View style={{ flex: 1 }}><T v="h3" c={C.greenDark}>KYC approved</T><T v="caption" c={C.greenDark}>Payouts are enabled</T></View>
      </Animated.View>
      <View style={[{ marginTop: 14, backgroundColor: C.card, borderRadius: R.lg, borderWidth: 1, borderColor: C.line }, shadow(1)]}>
        {([[FileText, 'PAN', k.pan], [Building2, 'Bank account', k.bank], [CreditCard, 'GSTIN', k.gstin]] as const).map(([I, l, v], i) => (
          <View key={l} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, borderTopWidth: i ? 1 : 0, borderColor: C.line }}>
            <I size={19} color={C.ink} />
            <T v="body" c={C.muted} style={{ flex: 1 }}>{l}</T>
            <T v="title">{v}</T>
          </View>
        ))}
      </View>
      <T v="caption" c={C.muted} style={{ marginTop: 12 }}>Numbers are stored encrypted and shown masked. Documents are in a private store, visible only to Sisdial admins.</T>
    </Screen>
  );
}
