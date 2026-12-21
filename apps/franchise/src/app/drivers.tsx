import React, { useState } from 'react';
import { View } from 'react-native';
import Animated, { FadeInDown, FadeOutLeft, LinearTransition } from 'react-native-reanimated';
import { Phone, Trash2, UserPlus } from 'lucide-react-native';
import { FRANCHISEE, vehicleById } from '@sisdial/core';
import { Button, C, F, Field, Header, PulseDot, R, Screen, Sheet, T, Tap, shadow, useToast } from '@sisdial/ui';
import { useF } from '../store';

export default function Drivers() {
  const toast = useToast();
  const { drivers, set } = useF();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [veh, setVeh] = useState(FRANCHISEE.vehicleIds[0]);
  return (
    <Screen header={<Header title="Drivers" sub="Drivers sign in to the Sisdial Driver app" />} footer={<Button title="Add driver" icon={<UserPlus size={18} color={C.ink} />} onPress={() => setOpen(true)} />}>
      {drivers.map((d, i) => (
        <Animated.View key={d.id} entering={FadeInDown.delay(i * 80).springify()} exiting={FadeOutLeft} layout={LinearTransition.springify()} style={[{ flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.card, borderRadius: R.lg, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: C.line }, shadow(1)]}>
          <View style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center' }}><T style={{ fontFamily: F.display, fontSize: 17, color: C.green }}>{d.name[0]}</T></View>
          <View style={{ flex: 1 }}>
            <T v="title">{d.name}</T>
            <T v="caption" c={C.muted}>{d.phone} · {d.vehicleId ? vehicleById(d.vehicleId).name : 'Invite sent'}</T>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 }}>
              {d.onDuty ? <PulseDot size={6} /> : <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: '#C9C6BA' }} />}
              <T v="caption" c={d.onDuty ? C.greenDark : C.muted}>{d.onDuty ? 'On duty · sharing location' : 'Off duty'}</T>
            </View>
          </View>
          <Tap onPress={() => toast(`Calling ${d.name}…`)} style={{ padding: 8 }}><Phone size={18} color={C.ink} /></Tap>
          <Tap onPress={() => { set({ drivers: drivers.filter((x) => x.id !== d.id) }); toast(`${d.name} removed`); }} style={{ padding: 8 }}><Trash2 size={17} color={C.muted} /></Tap>
        </Animated.View>
      ))}
      <Sheet visible={open} onClose={() => setOpen(false)}>
        <View style={{ paddingHorizontal: 20, gap: 12 }}>
          <T v="h2">Add a driver</T>
          <Field label="Name" value={name} onChangeText={setName} />
          <Field label="Mobile" prefix="+91" value={phone} onChangeText={(t) => setPhone(t.replace(/\D/g, '').slice(0, 10))} keyboardType="phone-pad" />
          <T v="caption" c={C.muted}>Assign to vehicle</T>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {FRANCHISEE.vehicleIds.map((v) => (
              <Tap key={v} onPress={() => setVeh(v)} style={{ flex: 1, padding: 12, borderRadius: R.md, alignItems: 'center', backgroundColor: veh === v ? C.ink : C.card, borderWidth: 1, borderColor: veh === v ? C.ink : C.line }}>
                <T v="title" c={veh === v ? C.white : C.ink}>{vehicleById(v).name}</T>
              </Tap>
            ))}
          </View>
          <Button title="Send invite on WhatsApp" disabled={!name || phone.length !== 10} onPress={() => { set({ drivers: [...drivers, { id: `d${Date.now()}`, name, phone: `+91 ${phone.slice(0, 5)} ${phone.slice(5)}`, vehicleId: veh, onDuty: false }] }); setOpen(false); setName(''); setPhone(''); toast(`Invite sent to ${name}`); }} />
        </View>
      </Sheet>
    </Screen>
  );
}
