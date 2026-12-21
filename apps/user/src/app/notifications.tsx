import React from 'react';
import { View } from 'react-native';
import Animated, { FadeInRight } from 'react-native-reanimated';
import { AlertTriangle, BadgeCheck, Clock3, PlayCircle } from 'lucide-react-native';
import { NOTIFICATIONS } from '@sisdial/core';
import { C, Header, R, Screen, T, shadow } from '@sisdial/ui';

const ICON = { proof: [PlayCircle, C.greenSoft, C.greenDark], approved: [BadgeCheck, C.blueSoft, C.blue], breakdown: [AlertTriangle, C.redSoft, C.red], wallet: [Clock3, C.amberSoft, C.amber] } as const;

export default function Notifications() {
  return (
    <Screen header={<Header title="Notifications" />}>
      {NOTIFICATIONS.map((n, i) => {
        const [I, bg, fg] = ICON[n.kind as keyof typeof ICON];
        return (
          <Animated.View key={n.id} entering={FadeInRight.delay(i * 90).springify()} style={[{ flexDirection: 'row', gap: 12, backgroundColor: C.card, borderRadius: R.lg, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: C.line }, shadow(1)]}>
            <View style={{ width: 42, height: 42, borderRadius: 14, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}><I size={20} color={fg} /></View>
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><T v="title">{n.title}</T><T v="caption" c={C.muted}>{n.when}</T></View>
              <T v="small" c={C.muted}>{n.body}</T>
            </View>
          </Animated.View>
        );
      })}
    </Screen>
  );
}
