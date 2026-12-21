import React, { useState } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Camera } from 'lucide-react-native';
import { FRANCHISEE, TODAY, setAvailability, vehicleById } from '@sisdial/core';
import { Button, C, Calendar, Field, Header, R, Screen, T, Tap, useToast } from '@sisdial/ui';
import { useF } from '../store';

export default function Breakdown() {
  const toast = useToast();
  const bump = useF((s) => s.bump);
  const [veh, setVeh] = useState(FRANCHISEE.vehicleIds[0]);
  const [date, setDate] = useState<Set<string>>(new Set([TODAY]));
  const [reason, setReason] = useState('');
  const [reason2, setReason2] = useState('LED screen');
  const [photo, setPhoto] = useState(false);
  return (
    <Screen header={<Header title="Report breakdown" sub="Customers choose a new date or wallet credit" />} footer={<Button title="Report breakdown" kind="danger" onPress={() => { [...date].forEach((d) => setAvailability(veh, d, { blocked: true })); bump(); toast('Breakdown reported · customers & admin notified'); router.back(); }} />}>
      <T v="caption" c={C.muted}>Vehicle</T>
      <View style={{ flexDirection: 'row', gap: 8, marginTop: 6 }}>
        {FRANCHISEE.vehicleIds.map((v) => (
          <Tap key={v} onPress={() => setVeh(v)} style={{ flex: 1, padding: 12, borderRadius: R.md, alignItems: 'center', backgroundColor: veh === v ? C.ink : C.card, borderWidth: 1, borderColor: veh === v ? C.ink : C.line }}>
            <T v="title" c={veh === v ? C.white : C.ink}>{vehicleById(v).name}</T>
          </Tap>
        ))}
      </View>
      <T v="caption" c={C.muted} style={{ marginTop: 16 }}>What broke?</T>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 6 }}>
        {['LED screen', 'Vehicle engine', 'Tyre', 'Generator / battery', 'Driver unavailable'].map((r) => (
          <Tap key={r} onPress={() => setReason2(r)} style={{ paddingHorizontal: 12, paddingVertical: 8, borderRadius: 99, backgroundColor: reason2 === r ? C.red : C.card, borderWidth: 1, borderColor: reason2 === r ? C.red : C.line }}>
            <T v="caption" c={reason2 === r ? C.white : C.ink} style={{ fontSize: 12.5 }}>{r}</T>
          </Tap>
        ))}
      </View>
      <Animated.View entering={FadeInDown} style={{ marginTop: 16, backgroundColor: C.card, borderRadius: R.lg, padding: 14, borderWidth: 1, borderColor: C.line }}>
        <Calendar getState={(d) => (d < TODAY ? 'past' : 'open')} selected={date} onPress={(d) => { const n = new Set(date); n.has(d) ? n.delete(d) : n.add(d); setDate(n); }} accent={C.red} legend={false} />
      </Animated.View>
      <Field label="Details" value={reason} onChangeText={setReason} placeholder="What happened?" multiline style={{ marginTop: 14 }} />
      <Tap onPress={() => setPhoto(true)} style={{ marginTop: 12, height: 90, borderRadius: R.lg, borderWidth: 1.5, borderStyle: 'dashed', borderColor: photo ? C.green : '#CFCBBE', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: photo ? C.greenSoft : 'transparent' }}>
        <Camera size={22} color={photo ? C.greenDark : C.muted} />
        <T v="caption" c={photo ? C.greenDark : C.muted}>{photo ? 'Photo attached' : 'Add a photo'}</T>
      </Tap>
    </Screen>
  );
}
