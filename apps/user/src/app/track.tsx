import React, { useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { router } from 'expo-router';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { ChevronLeft, ChevronRight, Clock, MapPin, ShieldCheck, Smartphone } from 'lucide-react-native';
import { PRODUCTS, SETTINGS, cityById, rangeLabel, tierOf, vehicleById, type Vehicle } from '@sisdial/core';
import { C, F, MapView, ProductPill, PulseDot, R, T, Tap, shadow, useInsets, useStatusBarDark } from '@sisdial/ui';
import { useApp } from '../store';

/** A demo route inside the vehicle's zone. In the real app this is the driver phone's GPS trail. */
function routeOf(v: Vehicle): [number, number][] {
  return v.zone.slice(1, 8).map(([x, y]) => [v.coord[0] + (x - v.coord[0]) * 0.6, v.coord[1] + (y - v.coord[1]) * 0.6] as [number, number]);
}

export default function Track() {
  const ins = useInsets();
  const setDark = useStatusBarDark();
  React.useEffect(() => setDark(true), []);
  const bookings = useApp((s) => s.bookings.filter((b) => b.status === 'live'));
  const [sel, setSel] = useState<string | null>(null);
  const [focus, setFocus] = useState<{ bounds?: [[number, number], [number, number]]; center?: [number, number]; zoom?: number; key: number }>();

  const all = useMemo(() => {
    const pts = bookings.flatMap((b) => vehicleById(b.vehicleId).zone);
    const xs = pts.map((p) => p[0]);
    const ys = pts.map((p) => p[1]);
    return { bounds: [[Math.min(...xs) - 0.3, Math.min(...ys) - 0.4], [Math.max(...xs) + 0.3, Math.max(...ys) + 0.3]] as [[number, number], [number, number]], key: 0 };
  }, [bookings.length]);

  const pick = (bookingId: string | null) => {
    setSel(bookingId);
    if (!bookingId) return setFocus({ ...all, key: Date.now() });
    const v = vehicleById(bookings.find((b) => b.id === bookingId)!.vehicleId);
    setFocus({ center: v.coord, zoom: 13.4, key: Date.now() });
  };

  const b = bookings.find((x) => x.id === sel);
  const v = b ? vehicleById(b.vehicleId) : null;

  return (
    <View style={{ flex: 1, backgroundColor: C.night }}>
      <MapView
        focus={focus ?? all}
        padding={50}
        zones={bookings.map((x) => ({ id: x.id, ring: vehicleById(x.vehicleId).zone, selected: x.id === sel }))}
        lives={bookings.map((x, i) => ({ id: x.id, label: vehicleById(x.vehicleId).name, path: routeOf(vehicleById(x.vehicleId)), seconds: 36 + i * 6, selected: x.id === sel }))}
        onPin={(id) => pick(id)}
      />

      <View style={{ position: 'absolute', top: ins.top + 6, left: 14, right: 14, gap: 10 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Tap onPress={() => router.back()} style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(28,31,36,0.92)', borderWidth: 1, borderColor: '#30353C', alignItems: 'center', justifyContent: 'center' }}>
            <ChevronLeft size={22} color={C.white} />
          </Tap>
          <View style={{ flex: 1, backgroundColor: 'rgba(28,31,36,0.92)', borderRadius: 22, borderWidth: 1, borderColor: '#30353C', paddingHorizontal: 14, paddingVertical: 8 }}>
            <T v="title" c={C.white}>Live tracking</T>
            <T v="caption" c={C.mutedDark}>{bookings.length} of your ads on the road now</T>
          </View>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          <Tap onPress={() => pick(null)} style={{ height: 36, paddingHorizontal: 14, borderRadius: 18, justifyContent: 'center', backgroundColor: sel ? 'rgba(28,31,36,0.92)' : C.green, borderWidth: 1, borderColor: sel ? '#30353C' : C.green }}>
            <T v="title" c={sel ? C.white : C.ink} style={{ fontSize: 13 }}>All vehicles</T>
          </Tap>
          {bookings.map((x, i) => (
            <Animated.View key={x.id} entering={FadeInDown.delay(i * 70)}>
              <Tap onPress={() => pick(x.id)} style={{ height: 36, paddingHorizontal: 12, borderRadius: 18, flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: sel === x.id ? C.green : 'rgba(28,31,36,0.92)', borderWidth: 1, borderColor: sel === x.id ? C.green : '#30353C' }}>
                <PulseDot size={6} color={sel === x.id ? C.ink : C.green} />
                <T v="title" c={sel === x.id ? C.ink : C.white} style={{ fontSize: 13 }}>{vehicleById(x.vehicleId).name}</T>
              </Tap>
            </Animated.View>
          ))}
        </ScrollView>
      </View>

      <View style={{ position: 'absolute', left: 14, right: 14, bottom: ins.bottom + 14 }}>
        {b && v ? (
          <Animated.View key={b.id} entering={FadeInUp.springify().damping(15)} style={[{ backgroundColor: C.ink2, borderRadius: R.xl, padding: 16, borderWidth: 1, borderColor: C.lineDark, gap: 12 }, shadow(3, '#000')]}>
            <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' }}>
              <View style={{ flex: 1 }}>
                <ProductPill product={b.product} />
                <T v="h2" c={C.white} style={{ marginTop: 8 }}>{v.name}</T>
                <T v="caption" c={C.mutedDark}>{cityById(v.cityId).name} · {v.code} · {rangeLabel(b.start, b.end)}</T>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#22301A', paddingHorizontal: 9, paddingVertical: 4, borderRadius: 99 }}>
                <PulseDot size={6} />
                <T v="caption" c={C.green}>Live</T>
              </View>
            </View>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <View style={{ flex: 1, backgroundColor: C.ink3, borderRadius: R.md, padding: 10, gap: 2 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}><Smartphone size={13} color={C.green} /><T v="caption" c={C.mutedDark}>Driver phone GPS</T></View>
                <T v="title" c={C.white} style={{ fontSize: 13.5 }}>{v.driver} · updated 8 s ago</T>
              </View>
              <View style={{ backgroundColor: C.ink3, borderRadius: R.md, padding: 10, gap: 2 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}><Clock size={13} color={C.green} /><T v="caption" c={C.mutedDark}>{PRODUCTS[b.product].slot}</T></View>
                <T v="title" c={C.white} style={{ fontSize: 13.5 }}>{b.product === 'static' ? 'All day' : SETTINGS.ledHours[tierOf(v.id)]}</T>
              </View>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <MapPin size={13} color={C.mutedDark} />
              <T v="caption" c={C.mutedDark} numberOfLines={1} style={{ flex: 1 }}>Inside zone · {v.areas.slice(0, 3).join(', ')}</T>
            </View>
            <Tap onPress={() => router.push(`/booking/${b.id}`)} style={{ height: 46, borderRadius: 23, backgroundColor: C.green, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
              <T v="title" style={{ fontFamily: F.heading }}>Booking, proofs & invoice</T>
              <ChevronRight size={18} color={C.ink} />
            </Tap>
          </Animated.View>
        ) : (
          <Animated.View entering={FadeInUp} style={[{ backgroundColor: 'rgba(20,22,26,0.94)', borderRadius: R.lg, padding: 14, borderWidth: 1, borderColor: C.lineDark, flexDirection: 'row', gap: 10, alignItems: 'center' }]}>
            <ShieldCheck size={18} color={C.green} />
            <T v="small" c="#D5D8DC" style={{ flex: 1 }}>Locations come from each driver’s phone (Sisdial Driver app). Tap a vehicle to see only its details.</T>
          </Animated.View>
        )}
      </View>
    </View>
  );
}
