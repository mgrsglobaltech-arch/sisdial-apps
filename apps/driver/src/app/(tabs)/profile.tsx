import React, { useState } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { AlertTriangle, CloudOff, LogOut, Phone, Truck } from 'lucide-react-native';
import { DRIVER, cityById, vehicleById } from '@sisdial/core';
import { Button, C, F, R, Screen, Sheet, T, Tap, shadow, useToast } from '@sisdial/ui';
import { useD } from '../../store';

export default function Profile() {
  const toast = useToast();
  const set = useD((s) => s.set);
  const v = vehicleById(DRIVER.vehicleId);
  const [bd, setBd] = useState(false);
  const [why, setWhy] = useState('LED screen');
  return (
    <Screen>
      <Animated.View entering={FadeInDown.springify()} style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <View style={{ width: 62, height: 62, borderRadius: 31, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center' }}><T style={{ fontFamily: F.display, fontSize: 24, color: C.green }}>R</T></View>
        <View><T v="h2">{DRIVER.name}</T><T v="small" c={C.muted}>{DRIVER.phone} · {DRIVER.franchisee}</T></View>
      </Animated.View>
      <View style={[{ marginTop: 18, backgroundColor: C.card, borderRadius: R.lg, borderWidth: 1, borderColor: C.line }, shadow(1)]}>
        {([[Truck, 'Vehicle', `${v.code} · ${v.name}, ${cityById(v.cityId).name}`], [Phone, 'Franchise owner', 'Anil Kumar · call'], [CloudOff, 'Offline queue', 'No pending uploads']] as const).map(([I, l, s], i) => (
          <View key={l} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderTopWidth: i ? 1 : 0, borderColor: C.line }}>
            <I size={19} color={C.ink} />
            <View style={{ flex: 1 }}><T v="title">{l}</T><T v="caption" c={C.muted}>{s}</T></View>
          </View>
        ))}
      </View>
      <Button title="Report breakdown" kind="danger" style={{ marginTop: 16 }} icon={<AlertTriangle size={18} color={C.white} />} onPress={() => setBd(true)} />
      <Tap onPress={() => { set({ onDuty: false }); router.replace('/'); }} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 18, padding: 12 }}>
        <LogOut size={16} color={C.red} /><T v="title" c={C.red}>Log out (restart demo)</T>
      </Tap>
      <Sheet visible={bd} onClose={() => setBd(false)}>
        <View style={{ paddingHorizontal: 20, gap: 12 }}>
          <T v="h2">What went wrong?</T>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {['LED screen', 'Vehicle engine', 'Tyre', 'Generator / battery', 'Accident'].map((r) => (
              <Tap key={r} onPress={() => setWhy(r)} style={{ paddingHorizontal: 12, paddingVertical: 8, borderRadius: 99, backgroundColor: why === r ? C.red : C.card, borderWidth: 1, borderColor: why === r ? C.red : C.line }}>
                <T v="caption" c={why === r ? C.white : C.ink} style={{ fontSize: 12.5 }}>{r}</T>
              </Tap>
            ))}
          </View>
          <T v="small" c={C.muted}>Tonight will be marked as a breakdown. Customers choose a new date or wallet credit.</T>
          <Button title="Report for tonight" kind="danger" onPress={() => { setBd(false); toast('Breakdown reported · franchise & admin notified'); }} />
        </View>
      </Sheet>
    </Screen>
  );
}
