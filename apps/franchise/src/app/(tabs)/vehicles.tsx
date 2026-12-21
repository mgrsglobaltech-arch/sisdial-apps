import React from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { CalendarDays, IndianRupee, Layers, User } from 'lucide-react-native';
import { FRANCHISEE, MODEL_INFO, TODAY, addDays, availability, cityById, vehicleById } from '@sisdial/core';
import { C, F, LEDVehicle, PulseDot, R, Screen, T, Tap, shadow } from '@sisdial/ui';
import { useF } from '../../store';

export default function Vehicles() {
  const drivers = useF((s) => s.drivers);
  useF((s) => s.rev);
  return (
    <Screen>
      <T v="h1">Vehicles</T>
      <T v="small" c={C.muted} style={{ marginBottom: 14 }}>{FRANCHISEE.model} · {MODEL_INFO[FRANCHISEE.model]}</T>
      {FRANCHISEE.vehicleIds.map((id, i) => {
        const v = vehicleById(id);
        const d = drivers.find((x) => x.vehicleId === id);
        const week = Array.from({ length: 7 }, (_, k) => availability(id, addDays(TODAY, k)));
        return (
          <Animated.View key={id} entering={FadeInDown.delay(i * 120).springify()} style={[{ backgroundColor: C.card, borderRadius: R.xl, marginBottom: 14, borderWidth: 1, borderColor: C.line, overflow: 'hidden' }, shadow(2)]}>
            <View style={{ backgroundColor: C.ink }}>
              <LEDVehicle width={358} mode={i ? 'day' : 'night'} banner="COASTAL REALTY" style={{ alignSelf: 'center', borderRadius: 0 }} />
              <View style={{ position: 'absolute', left: 14, top: 12, flexDirection: 'row', gap: 6, alignItems: 'center', backgroundColor: 'rgba(0,0,0,.55)', borderRadius: 99, paddingHorizontal: 9, paddingVertical: 4 }}>
                {d?.onDuty ? <PulseDot size={6} /> : null}
                <T v="caption" c={C.white}>{d?.onDuty ? 'On the road' : 'Parked'}</T>
              </View>
            </View>
            <View style={{ padding: 14, gap: 10 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <View>
                  <T v="h2">{v.name}</T>
                  <T v="caption" c={C.muted}>{v.code} · Serial SDV-{2610 + i} · {cityById(v.cityId).name}</T>
                </View>
                <View style={{ backgroundColor: C.ink, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 }}><T v="caption" c={C.green}>{v.model}</T></View>
              </View>
              <View style={{ flexDirection: 'row', gap: 4 }}>
                {week.map((a, k) => (
                  <View key={k} style={{ flex: 1, height: 26, borderRadius: 6, backgroundColor: a.blocked ? C.redSoft : a.soloBooked ? '#E8E6F8' : C.greenSoft, alignItems: 'center', justifyContent: 'center' }}>
                    <T style={{ fontFamily: F.bodySemi, fontSize: 9.5, color: a.blocked ? C.red : a.soloBooked ? '#4B3FA8' : C.greenDark }}>{a.blocked ? '—' : a.soloBooked ? 'S' : `${a.sharedBooked}`}</T>
                  </View>
                ))}
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <User size={13} color={C.muted} />
                <T v="caption" c={C.muted}>Driver: {d?.name ?? 'Not assigned'} · Zone: {v.areas.length} areas</T>
              </View>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                {([['avail', 'Calendar', CalendarDays], ['slots', 'Packages', Layers], ['prices', 'Prices', IndianRupee]] as const).map(([t, l, I]) => (
                  <Tap key={t} onPress={() => router.push(`/vehicle/${id}?tab=${t}`)} style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 11, borderRadius: R.md, backgroundColor: t === 'avail' ? C.green : C.paper }}>
                    <I size={15} color={C.ink} />
                    <T v="caption" style={{ fontFamily: F.bodySemi }}>{l}</T>
                  </Tap>
                ))}
              </View>
            </View>
          </Animated.View>
        );
      })}
    </Screen>
  );
}
