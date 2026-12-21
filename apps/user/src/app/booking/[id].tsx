import React, { useState } from 'react';
import { View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import Animated, { FadeInDown, FadeInRight, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import { AlertTriangle, CalendarClock, Download, FileCheck2, MapPin, Play, Wallet, XCircle } from 'lucide-react-native';
import { TODAY, addDays, canBook, cityById, dayLabel, inr, rangeLabel, vehicleById, PRODUCTS, SETTINGS } from '@sisdial/core';
import { Button, C, Calendar, F, Header, MapView, ProductPill, PulseDot, R, Screen, Sheet, T, Tap, shadow, useToast, type DayState } from '@sisdial/ui';
import { useApp } from '../../store';

const STEPS = ['Paid', 'Creative approved', 'Live', 'Completed'];

function Timeline({ step }: { step: number }) {
  const p = useSharedValue(0);
  React.useEffect(() => { p.value = withDelay(300, withTiming(step / (STEPS.length - 1), { duration: 1100 })); }, [step]);
  const a = useAnimatedStyle(() => ({ width: `${p.value * 100}%` as `${number}%` }));
  return (
    <View style={{ marginTop: 18 }}>
      <View style={{ position: 'absolute', left: 11, right: 11, top: 10, height: 3, borderRadius: 2, backgroundColor: '#2C3037' }}>
        <Animated.View style={[{ height: 3, borderRadius: 2, backgroundColor: C.green }, a]} />
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        {STEPS.map((s, i) => (
          <Animated.View key={s} entering={FadeInDown.delay(300 + i * 250)} style={{ alignItems: i === 0 ? 'flex-start' : i === STEPS.length - 1 ? 'flex-end' : 'center', width: 72 }}>
            <View style={{ width: 23, height: 23, borderRadius: 12, backgroundColor: i <= step ? C.green : C.ink3, borderWidth: 3, borderColor: C.ink, alignItems: 'center', justifyContent: 'center' }}>
              {i === step ? <PulseDot size={6} color={C.ink} /> : null}
            </View>
            <T v="caption" c={i <= step ? C.white : C.mutedDark} style={{ marginTop: 6, fontSize: 10.5, textAlign: i === 0 ? 'left' : i === STEPS.length - 1 ? 'right' : 'center' }}>{s}</T>
          </Animated.View>
        ))}
      </View>
    </View>
  );
}

export default function BookingDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const toast = useToast();
  const { bookings, set, wallet } = useApp();
  const b = bookings.find((x) => x.id === id);
  const [bd, setBd] = useState(false);
  const [newDate, setNewDate] = useState<Set<string>>(new Set());
  const [cancel, setCancel] = useState(false);
  const [resolved, setResolved] = useState(false);
  if (!b) return <Screen header={<Header title="Booking" />}><T>Not found</T></Screen>;
  const v = vehicleById(b.vehicleId);
  const city = cityById(v.cityId);
  const step = b.status === 'completed' ? 3 : b.status === 'live' ? 2 : b.creativeStatus === 'approved' ? 1 : 0;
  const path = v.zone.slice(0, 7).map(([x, y]) => [v.coord[0] + (x - v.coord[0]) * 0.6, v.coord[1] + (y - v.coord[1]) * 0.6] as [number, number]);
  const dayValue = Math.round(b.amount / b.days);

  const credit = (amt: number, label: string) => {
    set({ wallet: wallet + amt, bookings: bookings.map((x) => (x.id === b.id ? { ...x, ...(label === 'cancel' ? { status: 'cancelled' as const } : { breakdownDate: undefined }) } : x)) });
  };

  return (
    <Screen header={<Header title={b.id} sub={`${PRODUCTS[b.product].name} · ${v.name}`} dark />} dark={false}>
      <Animated.View entering={FadeInDown.springify()} style={{ backgroundColor: C.ink, borderRadius: R.xl, padding: 18 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <View style={{ flex: 1 }}>
            <ProductPill product={b.product} />
            <T v="h1" c={C.white} style={{ marginTop: 10 }}>{v.name}</T>
            <T v="small" c={C.mutedDark}>{city.name} · {v.code} · {rangeLabel(b.start, b.end)}</T>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <T v="caption" c={C.mutedDark}>Paid</T>
            <T style={{ fontFamily: F.display, fontSize: 22, color: C.white }}>{inr(b.amount)}</T>
          </View>
        </View>
        <Timeline step={step} />
      </Animated.View>

      {b.breakdownDate && !resolved ? (
        <Animated.View entering={FadeInRight.springify()} style={{ marginTop: 14, backgroundColor: C.redSoft, borderRadius: R.lg, padding: 14, borderWidth: 1, borderColor: '#F0CACA' }}>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <AlertTriangle size={20} color={C.red} />
            <View style={{ flex: 1 }}>
              <T v="title" c="#8E2B2B">No ad on {dayLabel(b.breakdownDate)} · vehicle breakdown</T>
              <T v="small" c="#8E2B2B">This day is not counted. Choose a new date or take {inr(dayValue)} as wallet credit.</T>
            </View>
          </View>
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
            <Button title="Pick new date" small kind="dark" full={false} onPress={() => setBd(true)} style={{ flex: 1 }} />
            <Button title={`Take ${inr(dayValue)} credit`} small kind="outline" full={false} style={{ flex: 1 }} onPress={() => { credit(dayValue, 'bd'); setResolved(true); toast(`${inr(dayValue)} added to wallet · valid 3 months`, <Wallet size={16} color={C.green} />); }} />
          </View>
        </Animated.View>
      ) : null}

      {b.status === 'live' ? (
        <Animated.View entering={FadeInDown.delay(150)} style={[{ marginTop: 14, borderRadius: R.lg, overflow: 'hidden', backgroundColor: C.ink }, shadow(2)]}>
          <View style={{ height: 210 }}>
            <MapView pins={[]} zones={[{ id: v.id, ring: v.zone, selected: true }]} focus={{ center: v.coord, zoom: 13.6, key: 1 }} live={{ path, seconds: 40 }} />
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14 }}>
            <PulseDot />
            <View style={{ flex: 1 }}>
              <T v="title" c={C.white}>Live · {v.driver} is on duty</T>
              <T v="caption" c={C.mutedDark}>Updated 12 s ago · inside {v.name} zone</T>
            </View>
            <View style={{ backgroundColor: '#22301A', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 99 }}><T v="caption" c={C.green}>LED {SETTINGS.ledHours[city.tier].split(' – ')[0]}+</T></View>
          </View>
        </Animated.View>
      ) : null}

      {b.proofs.length ? (
        <>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 22, marginBottom: 10 }}>
            <T v="h3">Daily proof videos</T>
            <T v="caption" c={C.muted}>Kept for 30 days</T>
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 10 }}>
            {b.proofs.slice(0, 6).map((p, i) => (
              <Animated.View key={p.id} entering={FadeInDown.delay(i * 70).springify()} style={{ width: '48.5%' }}>
                <Tap onPress={() => router.push(`/proof/${b.id}?p=${p.id}`)} style={{ height: 126, borderRadius: R.md, backgroundColor: '#07090B', overflow: 'hidden', padding: 10, justifyContent: 'space-between' }}>
                  <View style={{ position: 'absolute', right: -20, top: -20, width: 110, height: 110, borderRadius: 60, backgroundColor: [C.green, '#7FD3FF', '#FF8BD0'][i % 3], opacity: 0.2 }} />
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <T v="caption" c={C.green}>{i === 0 ? 'Today' : dayLabel(p.date)}</T>
                    <T v="caption" c={C.mutedDark}>0:{p.seconds}</T>
                  </View>
                  <View style={{ alignSelf: 'center', width: 38, height: 38, borderRadius: 19, backgroundColor: 'rgba(255,255,255,0.14)', alignItems: 'center', justifyContent: 'center' }}><Play size={17} color={C.white} fill={C.white} /></View>
                  <View>
                    <T style={{ fontFamily: F.bodySemi, fontSize: 10, color: C.white }}>{p.time} · {p.area}</T>
                    <T style={{ fontFamily: F.bodyMed, fontSize: 9, color: C.mutedDark }}>{p.lat.toFixed(4)} N, {p.lng.toFixed(4)} E</T>
                  </View>
                </Tap>
              </Animated.View>
            ))}
          </View>
        </>
      ) : null}

      <T v="h3" style={{ marginTop: 22, marginBottom: 10 }}>Details</T>
      <View style={[{ backgroundColor: C.card, borderRadius: R.lg, borderWidth: 1, borderColor: C.line }, shadow(1)]}>
        {[
          [FileCheck2, 'Ad creative', b.creativeStatus === 'approved' ? 'Approved' : b.creativeStatus === 'review' ? 'In review' : b.creativeStatus === 'design' ? 'Design in progress' : 'Not uploaded yet'],
          [MapPin, 'Areas', v.areas.slice(0, 3).join(', ') + '…'],
          [CalendarClock, 'Run', `${b.days} days · ${rangeLabel(b.start, b.end)}`],
        ].map(([I, l, val], i) => {
          const Icon = I as typeof MapPin;
          return (
            <View key={l as string} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderTopWidth: i ? 1 : 0, borderColor: C.line }}>
              <Icon size={18} color={C.greenDark} />
              <T v="body" c={C.muted} style={{ flex: 1 }}>{l as string}</T>
              <T v="bodyMed" style={{ maxWidth: '55%', textAlign: 'right' }}>{val as string}</T>
            </View>
          );
        })}
      </View>

      <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
        <Button title="GST invoice" kind="outline" small icon={<Download size={16} color={C.ink} />} style={{ flex: 1 }} full={false} onPress={() => toast('Invoice INV-2627-0412.pdf downloaded')} />
        {b.status !== 'completed' && b.status !== 'cancelled' ? (
          <Button title="Cancel" kind="ghost" small icon={<XCircle size={16} color={C.red} />} style={{ flex: 1, borderWidth: 1.5, borderColor: '#F0CACA' }} full={false} onPress={() => setCancel(true)} />
        ) : null}
      </View>

      <Sheet visible={bd} onClose={() => setBd(false)}>
        <View style={{ paddingHorizontal: 20 }}>
          <T v="h2">Pick a replacement date</T>
          <T v="small" c={C.muted} style={{ marginBottom: 12 }}>Any open evening in the next {SETTINGS.breakdownWindowDays} days</T>
          <Calendar
            getState={(d): DayState => (d < TODAY || d > addDays(TODAY, SETTINGS.breakdownWindowDays) ? 'past' : canBook(v.id, b.product, d) ? 'open' : 'booked')}
            selected={newDate}
            onPress={(d) => setNewDate(new Set([d]))}
          />
          <Button title={newDate.size ? `Move to ${dayLabel([...newDate][0])}` : 'Select a date'} disabled={!newDate.size} style={{ marginTop: 14 }} onPress={() => { setBd(false); setResolved(true); toast(`Moved to ${dayLabel([...newDate][0])}. Driver notified.`); }} />
        </View>
      </Sheet>

      <Sheet visible={cancel} onClose={() => setCancel(false)}>
        <View style={{ paddingHorizontal: 20, gap: 12 }}>
          <T v="h2">Cancel this booking?</T>
          <T v="body" c={C.muted}>We don’t give cash refunds. {inr(b.amount)} will be added to your Sisdial wallet, valid for 3 months on any city or ad type.</T>
          <Button title={`Cancel & credit ${inr(b.amount)}`} kind="danger" onPress={() => { credit(b.amount, 'cancel'); setCancel(false); toast(`${inr(b.amount)} added to wallet`, <Wallet size={16} color={C.green} />); router.back(); }} />
          <Button title="Keep booking" kind="outline" onPress={() => setCancel(false)} />
        </View>
      </Sheet>
    </Screen>
  );
}
