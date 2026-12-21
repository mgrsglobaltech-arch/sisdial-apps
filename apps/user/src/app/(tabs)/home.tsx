import React, { useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { router } from 'expo-router';
import Animated, { FadeIn, FadeInDown, FadeInUp, FadeOutDown, LinearTransition, ZoomIn } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { ArrowRight, Backpack, Bell, Check, ChevronLeft, Clock, MapPin, Search, ShoppingBag, Sparkles, Tag, Tv, Users, Image as ImageIcon, Newspaper } from 'lucide-react-native';
import {
  CITIES, PRODUCTS, SETTINGS, TODAY, VEHICLES, addDays, availability, cityById, inr, priceFor, vehicleById, vehiclesIn, weekday, MODEL_INFO, type ProductCode,
} from '@sisdial/core';
import { C, F, MapView, Marquee, Pill, PulseDot, R, Sheet, T, Tap, glow, shadow, useInsets, useStatusBarDark, useToast } from '@sisdial/ui';
import { useApp } from '../../store';

const PRODUCT_ICON: Record<ProductCode, typeof Tv> = { shared: Users, solo: Tv, static: ImageIcon, classified: Newspaper };

function LedMeter({ used, total = 10 }: { used: number; total?: number }) {
  return (
    <View style={{ flexDirection: 'row', gap: 3 }}>
      {Array.from({ length: total }).map((_, i) => (
        <Animated.View key={i} entering={FadeIn.delay(i * 40)} style={[{ width: 9, height: 16, borderRadius: 2.5, backgroundColor: i < used ? '#3A3F47' : C.green }, i >= used && glow(C.green, 4)]} />
      ))}
    </View>
  );
}

function VehicleSheet({ id, onClose }: { id: string | null; onClose: () => void }) {
  const selected = useApp((s) => s.selected);
  const toggle = useApp((s) => s.toggleVehicle);
  const set = useApp((s) => s.set);
  const v = id ? vehicleById(id) : null;
  const days = useMemo(() => Array.from({ length: 14 }, (_, i) => addDays(TODAY, i)), []);
  if (!v) return <Sheet visible={false} onClose={onClose} dark><View /></Sheet>;
  const city = cityById(v.cityId);
  const tonight = availability(v.id, TODAY);
  const isSel = selected.includes(v.id);
  return (
    <Sheet visible={!!id} onClose={onClose} dark maxHeight="86%">
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 10 }} showsVerticalScrollIndicator={false}>
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' }}>
          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
              <PulseDot size={8} />
              <T v="caption" c={C.green}>On the road today</T>
            </View>
            <T v="h1" c={C.white} style={{ marginTop: 6 }}>{v.name}</T>
            <T v="small" c={C.mutedDark}>{city.name} · {v.code}</T>
          </View>
          <View style={{ alignItems: 'flex-end', gap: 6 }}>
            <Pill label={v.model} bg="#22301A" fg={C.green} />
            <T v="caption" c={C.mutedDark}>Tier {city.tier} city</T>
          </View>
        </View>
        <T v="caption" c={C.mutedDark} style={{ marginTop: 4 }}>{MODEL_INFO[v.model]}</T>

        <View style={{ marginTop: 16, backgroundColor: C.ink3, borderRadius: R.lg, padding: 14, gap: 12 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <View>
              <T v="label" c={C.mutedDark}>Tonight · Shared slots</T>
              <T v="h3" c={C.white} style={{ marginTop: 4 }}>{tonight.soloBooked ? 'Solo booked tonight' : `${10 - tonight.sharedBooked} of 10 free`}</T>
            </View>
            <LedMeter used={tonight.soloBooked ? 10 : tonight.sharedBooked} />
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Clock size={14} color={C.mutedDark} />
            <T v="small" c={C.mutedDark}>LED runs {SETTINGS.ledHours[city.tier]} · banner in daytime</T>
          </View>
        </View>

        <T v="label" c={C.mutedDark} style={{ marginTop: 18, marginBottom: 10 }}>Next 14 days</T>
        <View style={{ flexDirection: 'row', gap: 4 }}>
          {days.map((d, i) => {
            const a = availability(v.id, d);
            const level = a.blocked ? 'blocked' : a.soloBooked || a.sharedBooked >= 10 ? 'full' : a.sharedBooked >= 6 ? 'busy' : 'open';
            const col = { blocked: C.red, full: '#3A3F47', busy: '#C7D98F', open: C.green }[level];
            return (
              <Animated.View key={d} entering={FadeInUp.delay(i * 30)} style={{ flex: 1, alignItems: 'center', gap: 4 }}>
                <View style={{ width: '100%', height: 30, borderRadius: 5, backgroundColor: col, opacity: level === 'full' ? 1 : 0.92 }} />
                <T style={{ fontFamily: F.bodyMed, fontSize: 9.5, color: C.mutedDark }}>{weekday(d)[0]}</T>
              </Animated.View>
            );
          })}
        </View>
        <View style={{ flexDirection: 'row', gap: 12, marginTop: 8 }}>
          {[[C.green, 'Open'], ['#C7D98F', 'Filling fast'], ['#3A3F47', 'Full'], [C.red, 'Closed']].map(([c, l]) => (
            <View key={l} style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}><View style={{ width: 8, height: 8, borderRadius: 2, backgroundColor: c }} /><T v="caption" c={C.mutedDark}>{l}</T></View>
          ))}
        </View>

        <T v="label" c={C.mutedDark} style={{ marginTop: 18, marginBottom: 10 }}>Areas covered</T>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 7 }}>
          {v.areas.map((a, i) => (
            <Animated.View key={a} entering={ZoomIn.delay(i * 50)} style={{ flexDirection: 'row', alignItems: 'center', gap: 5, borderWidth: 1, borderColor: '#384030', backgroundColor: '#1D2419', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 99 }}>
              <MapPin size={12} color={C.green} />
              <T v="caption" c="#DDE6CF">{a}</T>
            </Animated.View>
          ))}
        </View>

        <T v="label" c={C.mutedDark} style={{ marginTop: 18, marginBottom: 6 }}>Ad types & prices</T>
        {(['shared', 'solo', 'static', 'classified'] as ProductCode[]).map((p) => {
          const I = PRODUCT_ICON[p];
          const pr = p === 'shared' ? { price: SETTINGS.shared.packages[0].price, unit: '/10 days', mrp: SETTINGS.shared.dailyPrice * 10 } : priceFor(v.id, p);
          return (
            <View key={p} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 11, borderBottomWidth: 1, borderColor: C.lineDark, gap: 12 }}>
              <View style={{ width: 34, height: 34, borderRadius: 10, backgroundColor: C.ink3, alignItems: 'center', justifyContent: 'center' }}><I size={17} color={C.green} /></View>
              <View style={{ flex: 1 }}>
                <T v="title" c={C.white}>{PRODUCTS[p].name}</T>
                <T v="caption" c={C.mutedDark}>{PRODUCTS[p].slot}</T>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                {pr.mrp ? <T v="caption" c={C.mutedDark} style={{ textDecorationLine: 'line-through' }}>{inr(pr.mrp)}</T> : null}
                <T v="title" c={C.white}>{inr(pr.price)}<T v="caption" c={C.mutedDark}> {pr.unit}</T></T>
              </View>
            </View>
          );
        })}
      </ScrollView>
      <View style={{ flexDirection: 'row', gap: 10, paddingHorizontal: 20, paddingTop: 12 }}>
        <Tap onPress={() => { toggle(v.id); onClose(); }} style={[{ flex: 1, height: 52, borderRadius: 99, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8, backgroundColor: isSel ? C.ink3 : C.green, borderWidth: isSel ? 1 : 0, borderColor: C.green }]}>
          {isSel ? <Check size={18} color={C.green} /> : null}
          <T v="title" c={isSel ? C.green : C.ink} style={{ fontFamily: F.heading }}>{isSel ? 'Selected · tap to remove' : 'Select this vehicle'}</T>
        </Tap>
        {!isSel ? (
          <Tap onPress={() => { set({ selected: [v.id] }); onClose(); router.push('/book'); }} style={{ height: 52, paddingHorizontal: 18, borderRadius: 99, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#454A52' }}>
            <T v="title" c={C.white}>Book now</T>
          </Tap>
        ) : null}
      </View>
    </Sheet>
  );
}

export default function Home() {
  const ins = useInsets();
  const setDark = useStatusBarDark();
  React.useEffect(() => setDark(true), []);
  const toast = useToast();
  const selected = useApp((s) => s.selected);
  const cart = useApp((s) => s.cart);
  const [cityId, setCityId] = useState<string | null>(null);
  const [focus, setFocus] = useState<{ center?: [number, number]; zoom?: number; bounds?: [[number, number], [number, number]]; key: number } | undefined>();
  const [sheet, setSheet] = useState<string | null>(null);
  const [search, setSearch] = useState(false);

  const city = cityId ? cityById(cityId) : null;
  const goCity = (id: string) => {
    const pts = vehiclesIn(id).flatMap((v) => v.zone);
    const xs = pts.map((p) => p[0]);
    const ys = pts.map((p) => p[1]);
    setCityId(id);
    setFocus({ bounds: [[Math.min(...xs) - 0.004, Math.min(...ys) - 0.006], [Math.max(...xs) + 0.004, Math.max(...ys) + 0.004]], key: Date.now() });
  };
  const goAll = () => { setCityId(null); setFocus({ bounds: [[76.6, 12.4], [84.9, 19.95]], key: Date.now() }); };

  const clusters = CITIES.map((c) => ({ id: c.id, name: c.name, count: vehiclesIn(c.id).length, coord: c.centre }));
  const pins = VEHICLES.map((v) => ({ id: v.id, name: v.name, sub: `${10 - availability(v.id, TODAY).sharedBooked} free`, coord: v.coord, selected: selected.includes(v.id) }));
  const zones = city ? vehiclesIn(city.id).map((v) => ({ id: v.id, ring: v.zone, selected: selected.includes(v.id) })) : [];

  return (
    <View style={{ flex: 1, backgroundColor: C.night }}>
      <MapView clusters={clusters} pins={pins} zones={zones} focus={focus} padding={60} onCity={goCity} onPin={(id) => { const v = vehicleById(id); if (v.cityId !== cityId) setCityId(v.cityId); setSheet(id); }} />

      {/* top overlay */}
      <LinearGradient pointerEvents="none" colors={['rgba(13,15,18,0.95)', 'rgba(13,15,18,0.6)', 'rgba(13,15,18,0)']} style={{ position: 'absolute', top: 0, left: 0, right: 0, height: ins.top + 150 }} />
      <View style={{ position: 'absolute', top: ins.top + 6, left: 14, right: 14, gap: 10 }}>
        <Animated.View entering={FadeInDown.springify().damping(16)} style={{ flexDirection: 'row', gap: 8 }}>
          <Tap onPress={() => setSearch(true)} style={[{ flex: 1, height: 48, borderRadius: 24, backgroundColor: 'rgba(28,31,36,0.92)', borderWidth: 1, borderColor: '#30353C', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, gap: 10 }, { backdropFilter: 'blur(10px)' } as object]} scaleTo={0.98}>
            <Search size={18} color={C.mutedDark} />
            <T v="bodyMed" c={C.mutedDark}>Search city or area</T>
          </Tap>
          <Tap onPress={() => router.push('/notifications')} style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: 'rgba(28,31,36,0.92)', borderWidth: 1, borderColor: '#30353C', alignItems: 'center', justifyContent: 'center' }}>
            <Bell size={19} color={C.white} />
            <View style={{ position: 'absolute', top: 12, right: 13, width: 8, height: 8, borderRadius: 4, backgroundColor: C.green }} />
          </Tap>
          <Tap onPress={() => (cart.length ? router.push('/cart') : toast('Your cart is empty. Select vehicles on the map.'))} style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: cart.length ? C.green : 'rgba(28,31,36,0.92)', borderWidth: 1, borderColor: cart.length ? C.green : '#30353C', alignItems: 'center', justifyContent: 'center' }}>
            <ShoppingBag size={19} color={cart.length ? C.ink : C.white} />
            {cart.length ? (
              <Animated.View key={cart.length} entering={ZoomIn.springify().damping(8)} style={{ position: 'absolute', top: -2, right: -2, width: 18, height: 18, borderRadius: 9, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center' }}>
                <T style={{ fontFamily: F.display, fontSize: 10, color: C.green }}>{cart.length}</T>
              </Animated.View>
            ) : null}
          </Tap>
        </Animated.View>

        {city ? (
          <Animated.View entering={FadeInDown.springify()} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Tap onPress={goAll} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, height: 36, paddingLeft: 8, paddingRight: 12, borderRadius: 18, backgroundColor: C.green }}>
              <ChevronLeft size={16} color={C.ink} />
              <T v="title" c={C.ink} style={{ fontSize: 13 }}>All cities</T>
            </Tap>
            <View style={{ flex: 1, height: 36, borderRadius: 18, backgroundColor: 'rgba(28,31,36,0.92)', borderWidth: 1, borderColor: '#30353C', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, gap: 6 }}>
              <T v="title" c={C.white} style={{ fontSize: 13 }} numberOfLines={1}>{city.name}</T>
              <T v="caption" c={C.mutedDark} numberOfLines={1}>· Tier {city.tier} · LED {SETTINGS.ledHours[city.tier]}</T>
            </View>
          </Animated.View>
        ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
            {CITIES.map((c, i) => (
              <Animated.View key={c.id} entering={FadeInDown.delay(120 + i * 70).springify()}>
                <Tap onPress={() => goCity(c.id)} style={{ height: 36, paddingHorizontal: 14, borderRadius: 18, backgroundColor: 'rgba(28,31,36,0.92)', borderWidth: 1, borderColor: '#30353C', flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <T v="title" c={C.white} style={{ fontSize: 13 }}>{c.name}</T>
                  <View style={{ minWidth: 20, height: 20, borderRadius: 10, backgroundColor: C.green, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 5 }}>
                    <T style={{ fontFamily: F.display, fontSize: 11, color: C.ink }}>{vehiclesIn(c.id).length}</T>
                  </View>
                </Tap>
              </Animated.View>
            ))}
          </ScrollView>
        )}
      </View>

      {/* bottom overlay */}
      <View style={{ position: 'absolute', left: 0, right: 0, bottom: ins.bottom + 84, gap: 10 }} pointerEvents="box-none">
        {selected.length > 0 ? (
          <Animated.View entering={FadeInUp.springify().damping(14)} exiting={FadeOutDown.duration(200)} layout={LinearTransition.springify()} style={{ paddingHorizontal: 14 }}>
            <Tap onPress={() => router.push('/book')} style={[{ height: 60, borderRadius: 30, backgroundColor: C.green, flexDirection: 'row', alignItems: 'center', paddingLeft: 8, paddingRight: 18, gap: 12 }, glow(C.green, 16)]}>
              <View style={{ flexDirection: 'row' }}>
                {selected.slice(0, 3).map((id, i) => (
                  <Animated.View key={id} entering={ZoomIn.springify()} style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: C.ink, borderWidth: 2, borderColor: C.green, marginLeft: i ? -14 : 0, alignItems: 'center', justifyContent: 'center' }}>
                    <T style={{ fontFamily: F.display, fontSize: 12, color: C.green }}>{vehicleById(id).name.slice(0, 2).toUpperCase()}</T>
                  </Animated.View>
                ))}
              </View>
              <View style={{ flex: 1 }}>
                <T v="title" c={C.ink} style={{ fontFamily: F.heading, fontSize: 16 }}>Proceed · {selected.length} vehicle{selected.length > 1 ? 's' : ''}</T>
                <T v="caption" c="#2F4614" numberOfLines={1}>{selected.map((id) => vehicleById(id).name).join(' + ')}</T>
              </View>
              <ArrowRight size={22} color={C.ink} />
            </Tap>
          </Animated.View>
        ) : city ? (
          <Animated.View entering={FadeInUp} style={{ alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: 'rgba(20,22,26,0.92)', borderRadius: 99, paddingHorizontal: 14, paddingVertical: 9, borderWidth: 1, borderColor: '#30353C' }}>
            <Sparkles size={14} color={C.green} />
            <T v="caption" c={C.white}>Tap pins to see areas & dates · select one or more</T>
          </Animated.View>
        ) : (
          <>
            <View style={{ marginHorizontal: 14, borderRadius: 14, backgroundColor: 'rgba(5,6,7,0.85)', paddingVertical: 8, borderWidth: 1, borderColor: '#22301A' }}>
              <Marquee items={['Live now · 5 vehicles on the road', 'Shared from ₹800/day', 'Solo evenings from ₹3,500', 'Classifieds: 5 days + 1 free', 'Proof video every evening']} />
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingHorizontal: 14 }}>
              {([['shared', 'From ₹800/day'], ['solo', 'From ₹3,500/evening'], ['static', '25-day banner'], ['classified', '5 + 1 days'], ['backpack', '₹2,000/device/day']] as const).map(([k, sub], i) => {
                const I = k === 'backpack' ? Backpack : PRODUCT_ICON[k];
                const name = k === 'backpack' ? 'Backpacks' : PRODUCTS[k].name;
                return (
                  <Animated.View key={k} entering={FadeInUp.delay(200 + i * 80).springify().damping(14)}>
                    <Tap
                      onPress={() => {
                        if (k === 'backpack') return router.push('/backpacks');
                        useApp.getState().set({});
                        goCity(cityId ?? 'vsp');
                        toast(`${name}: tap a vehicle pin to choose dates`, <Tag size={16} color={C.green} />);
                      }}
                      style={[{ width: 142, borderRadius: R.lg, padding: 14, backgroundColor: i === 0 ? C.green : 'rgba(28,31,36,0.95)', borderWidth: 1, borderColor: i === 0 ? C.green : '#30353C', gap: 10 }, shadow(2, '#000')]}
                    >
                      <View style={{ width: 36, height: 36, borderRadius: 12, backgroundColor: i === 0 ? C.ink : '#2A2F36', alignItems: 'center', justifyContent: 'center' }}>
                        <I size={18} color={C.green} />
                      </View>
                      <View>
                        <T v="title" c={i === 0 ? C.ink : C.white}>{name}</T>
                        <T v="caption" c={i === 0 ? '#2F4614' : C.mutedDark}>{sub}</T>
                      </View>
                    </Tap>
                  </Animated.View>
                );
              })}
            </ScrollView>
          </>
        )}
      </View>

      <VehicleSheet id={sheet} onClose={() => setSheet(null)} />

      <Sheet visible={search} onClose={() => setSearch(false)} dark>
        <View style={{ paddingHorizontal: 20, paddingBottom: 10 }}>
          <T v="h2" c={C.white} style={{ marginBottom: 12 }}>Where do you want to advertise?</T>
          {CITIES.map((c, i) => (
            <Animated.View key={c.id} entering={FadeInDown.delay(i * 60)}>
              <Tap onPress={() => { setSearch(false); goCity(c.id); }} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 13, gap: 12, borderBottomWidth: 1, borderColor: C.lineDark }}>
                <View style={{ width: 38, height: 38, borderRadius: 12, backgroundColor: C.ink3, alignItems: 'center', justifyContent: 'center' }}><MapPin size={18} color={C.green} /></View>
                <View style={{ flex: 1 }}>
                  <T v="title" c={C.white}>{c.name}</T>
                  <T v="caption" c={C.mutedDark}>{vehiclesIn(c.id).map((v) => v.areas.slice(0, 2).join(', ')).join(' · ')}</T>
                </View>
                <Pill label={`${vehiclesIn(c.id).length} live`} bg="#22301A" fg={C.green} />
              </Tap>
            </Animated.View>
          ))}
          <T v="caption" c={C.mutedDark} style={{ marginTop: 14 }}>Coming in January: 15 more vehicles incl. Vijayawada.</T>
        </View>
      </Sheet>
    </View>
  );
}
