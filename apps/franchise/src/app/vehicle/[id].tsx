import React, { useState } from 'react';
import { View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import Animated, { FadeIn, FadeInDown, FadeInUp, FadeOutDown, FadeOutLeft, LinearTransition } from 'react-native-reanimated';
import { AlertTriangle, Ban, Lock, MapPin, Plus, Radio, Trash2 } from 'lucide-react-native';
import {
  SETTINGS, TODAY, addDays, availability, cityById, inr, rangeLabel, setAvailability, tierOf, vehicleById,
} from '@sisdial/core';
import { Button, C, Calendar, F, Field, Header, ProductPill, R, Screen, Segmented, Sheet, T, Tap, Toggle, shadow, useToast, type DayState } from '@sisdial/ui';
import { useF } from '../../store';

function Availability({ id }: { id: string }) {
  const toast = useToast();
  const { rev, bump } = useF();
  const [sel, setSel] = useState<Set<string>>(new Set());
  const [shared, setShared] = useState(true);
  const [solo, setSolo] = useState(true);
  const [stat, setStat] = useState(true);
  const getState = (d: string): DayState => {
    if (d < TODAY) return 'past';
    const a = availability(id, d);
    if (a.blocked) return 'blocked';
    return 'open';
  };
  const first = [...sel][0];
  const apply = (patch: Parameters<typeof setAvailability>[2], msg: string) => {
    sel.forEach((d) => setAvailability(id, d, patch));
    bump();
    setSel(new Set());
    toast(msg);
  };
  return (
    <View>
      <View style={[{ backgroundColor: C.card, borderRadius: R.lg, padding: 14, borderWidth: 1, borderColor: C.line }, shadow(1)]}>
        <Calendar
          key={rev}
          getState={getState}
          selected={sel}
          legend={false}
          onPress={(d) => {
            if (d < TODAY) return;
            const n = new Set(sel);
            if (n.has(d)) n.delete(d);
            else n.add(d);
            setSel(n);
            if (n.size === 1) { const a = availability(id, [...n][0]); setShared(a.sharedOpen); setSolo(a.soloOpen); setStat(a.staticOpen); }
          }}
          renderBadge={(d) => {
            if (d < TODAY) return null;
            const a = availability(id, d);
            if (a.blocked) return <Ban size={10} color={C.red} />;
            return (
              <View style={{ flexDirection: 'row', gap: 1.5, marginTop: 2 }}>
                {a.soloBooked ? <T style={{ fontFamily: F.bodySemi, fontSize: 8.5, color: '#4B3FA8' }}>SOLO</T> : <T style={{ fontFamily: F.bodySemi, fontSize: 8.5, color: a.sharedBooked >= 10 ? C.red : C.greenDark }}>{a.sharedBooked}/10</T>}
              </View>
            );
          }}
        />
        <View style={{ flexDirection: 'row', gap: 12, marginTop: 10, flexWrap: 'wrap' }}>
          <T v="caption" c={C.muted}>6/10 = Shared ads booked</T>
          <T v="caption" c="#4B3FA8">SOLO = Solo evening</T>
          <T v="caption" c={C.red}>⊘ Blocked</T>
        </View>
      </View>
      {sel.size === 0 ? (
        <Animated.View entering={FadeIn} style={{ marginTop: 12, flexDirection: 'row', gap: 8, alignItems: 'center', backgroundColor: C.blueSoft, padding: 12, borderRadius: R.md }}>
          <Radio size={16} color={C.blue} />
          <T v="small" c="#1F5BB0" style={{ flex: 1 }}>Tap one or more dates to open, close or block them. Customers see changes instantly.</T>
        </Animated.View>
      ) : (
        <Animated.View entering={FadeInUp.springify().damping(15)} exiting={FadeOutDown.duration(150)} style={[{ marginTop: 12, backgroundColor: C.ink, borderRadius: R.lg, padding: 16, gap: 12 }, shadow(3)]}>
          <T v="title" c={C.white}>{sel.size === 1 ? rangeLabel(first, first) : `${sel.size} dates selected`}</T>
          {([['Shared Ads', shared, setShared], ['Solo', solo, setSolo], ['Static Banner', stat, setStat]] as const).map(([l, v, f]) => (
            <View key={l} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <T v="bodyMed" c="#D5D8DC">{l} open</T>
              <Toggle value={v} onChange={f} dark />
            </View>
          ))}
          <Button title="Apply to selected dates" onPress={() => apply({ sharedOpen: shared, soloOpen: solo, staticOpen: stat, blocked: false }, 'Availability updated · live for customers')} />
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Button title="Block whole day" kind="danger" small full={false} style={{ flex: 1 }} onPress={() => apply({ blocked: true }, `${sel.size} day(s) blocked`)} />
            <Button title="Allow 1-day Solo" kind="light" small full={false} style={{ flex: 1 }} onPress={() => apply({ soloOpen: true, blocked: false }, 'Solo allowed · shared ads move to a later date')} />
          </View>
        </Animated.View>
      )}
    </View>
  );
}

function Slots({ id }: { id: string }) {
  const toast = useToast();
  const { slots, set } = useF();
  const mine = slots.filter((s) => s.vehicleId === id);
  const [open, setOpen] = useState(false);
  const [prod, setProd] = useState<'shared' | 'classified'>('shared');
  const [len, setLen] = useState(10);
  const [start, setStart] = useState<Set<string>>(new Set([addDays(TODAY, 3)]));
  const pk = SETTINGS.shared.packages.find((p) => p.days === len);
  const price = prod === 'shared' ? pk?.price ?? len * 1000 : 2500;
  const s0 = [...start][0];
  return (
    <View>
      <T v="small" c={C.muted} style={{ marginBottom: 12 }}>Ready packages appear on your vehicle’s page. Customers add them to cart in one tap.</T>
      {mine.map((s, i) => (
        <Animated.View key={s.id} entering={FadeInDown.delay(i * 60).springify()} exiting={FadeOutLeft} layout={LinearTransition.springify()} style={[{ flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.card, borderRadius: R.lg, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: C.line }, shadow(1)]}>
          <View style={{ width: 50, height: 52, borderRadius: 12, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center' }}>
            <T style={{ fontFamily: F.display, fontSize: 19, color: C.green }}>{s.days}{s.bonusDays ? '+1' : ''}</T>
            <T style={{ fontFamily: F.bodyMed, fontSize: 9, color: C.mutedDark }}>days</T>
          </View>
          <View style={{ flex: 1, gap: 4 }}>
            <ProductPill product={s.product} />
            <T v="title">{rangeLabel(s.start, s.end)}</T>
          </View>
          <T v="title" style={{ fontFamily: F.display }}>{inr(s.price)}</T>
          <Tap onPress={() => { set({ slots: slots.filter((x) => x.id !== s.id) }); toast('Package removed'); }} style={{ padding: 4 }}><Trash2 size={17} color={C.muted} /></Tap>
        </Animated.View>
      ))}
      <Button title="New ready package" kind="dark" icon={<Plus size={18} color={C.green} />} onPress={() => setOpen(true)} />
      <Sheet visible={open} onClose={() => setOpen(false)}>
        <View style={{ paddingHorizontal: 20, gap: 12 }}>
          <T v="h2">New ready package</T>
          <Segmented options={[{ key: 'shared', label: 'Shared' }, { key: 'classified', label: 'Classifieds 5+1' }]} value={prod} onChange={setProd} />
          {prod === 'shared' ? (
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {SETTINGS.shared.packages.map((p) => (
                <Tap key={p.days} onPress={() => setLen(p.days)} style={{ flex: 1, alignItems: 'center', paddingVertical: 10, borderRadius: R.md, backgroundColor: len === p.days ? C.ink : C.card, borderWidth: 1, borderColor: len === p.days ? C.ink : C.line }}>
                  <T v="title" c={len === p.days ? C.white : C.ink}>{p.days} days</T>
                  <T v="caption" c={len === p.days ? C.green : C.muted}>{inr(p.price)}</T>
                </Tap>
              ))}
            </View>
          ) : null}
          <Calendar getState={(d) => (d < TODAY ? 'past' : 'open')} selected={start} onPress={(d) => setStart(new Set([d]))} legend={false} />
          <Button title={`Publish · ${rangeLabel(s0, addDays(s0, (prod === 'shared' ? len : 6) - 1))} · ${inr(price)}`} onPress={() => {
            const days = prod === 'shared' ? len : 5;
            set({ slots: [{ id: `n${Date.now()}`, vehicleId: id, product: prod, start: s0, end: addDays(s0, (prod === 'shared' ? len : 6) - 1), days, bonusDays: prod === 'shared' ? 0 : 1, price, label: prod === 'shared' ? `${len}-day package` : '5 + 1 days' }, ...slots] });
            setOpen(false);
            toast('Package published · live in the Sisdial app');
          }} />
        </View>
      </Sheet>
    </View>
  );
}

function Prices({ id }: { id: string }) {
  const toast = useToast();
  const { prices, set } = useF();
  const v = vehicleById(id);
  const tier = tierOf(id);
  const p = prices[id];
  const [solo, setSolo] = useState(String(p.solo));
  const [offer, setOffer] = useState(p.soloOffer ? String(p.soloOffer) : '');
  const [stat, setStat] = useState(String(p.staticDaily));
  const [cls, setCls] = useState(String(p.classifiedDaily));
  const floor = SETTINGS.solo.floorByTier[tier];
  const soloErr = +solo < floor;
  const offerErr = !!offer && +offer < floor;
  const statErr = +stat < SETTINGS.static.minDaily || +stat > SETTINGS.static.standardDaily;
  if (v.model !== 'FOFO') {
    return (
      <View style={{ alignItems: 'center', padding: 30, gap: 10 }}>
        <Lock size={28} color={C.muted} />
        <T v="h3">Prices are set by Sisdial</T>
        <T v="body" c={C.muted} center>This vehicle runs on the FOCO model.</T>
      </View>
    );
  }
  return (
    <View style={{ gap: 14 }}>
      <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center', backgroundColor: C.amberSoft, padding: 12, borderRadius: R.md }}>
        <AlertTriangle size={16} color="#8A5B00" />
        <T v="small" c="#8A5B00" style={{ flex: 1 }}>Tier {tier} floor for a Solo evening is {inr(floor)}. You can’t go below it.</T>
      </View>
      <View style={[{ backgroundColor: C.card, borderRadius: R.lg, padding: 14, gap: 14, borderWidth: 1, borderColor: C.line }, shadow(1)]}>
        <T v="title">Solo · per evening</T>
        <Field label="Price" prefix="₹" value={solo} onChangeText={(t) => setSolo(t.replace(/\D/g, ''))} keyboardType="number-pad" />
        {soloErr ? <Animated.View entering={FadeIn}><T v="caption" c={C.red}>Below the floor of {inr(floor)}</T></Animated.View> : null}
        <Field label="Offer price (shown struck-out, optional)" prefix="₹" value={offer} onChangeText={(t) => setOffer(t.replace(/\D/g, ''))} keyboardType="number-pad" placeholder="e.g. 6000" />
        {offerErr ? <Animated.View entering={FadeIn}><T v="caption" c={C.red}>Offer can’t go below the floor either</T></Animated.View> : null}
      </View>
      <View style={[{ backgroundColor: C.card, borderRadius: R.lg, padding: 14, gap: 14, borderWidth: 1, borderColor: C.line }, shadow(1)]}>
        <T v="title">Static Banner · per day (25 days)</T>
        <Field label={`Between ${inr(SETTINGS.static.minDaily)} and ${inr(SETTINGS.static.standardDaily)}`} prefix="₹" value={stat} onChangeText={(t) => setStat(t.replace(/\D/g, ''))} keyboardType="number-pad" />
        {statErr ? <T v="caption" c={C.red}>Must be ₹500 – ₹1,000</T> : <T v="caption" c={C.muted}>Customer pays {inr(+stat * 25)} for 25 days</T>}
      </View>
      <View style={[{ backgroundColor: C.card, borderRadius: R.lg, padding: 14, gap: 14, borderWidth: 1, borderColor: C.line }, shadow(1)]}>
        <T v="title">Classifieds · per day (5 + 1 free)</T>
        <Field prefix="₹" value={cls} onChangeText={(t) => setCls(t.replace(/\D/g, ''))} keyboardType="number-pad" />
        <T v="caption" c={C.muted}>Customer pays {inr(+cls * 5)} for 6 days</T>
      </View>
      <T v="caption" c={C.muted}>Shared package prices are set by Sisdial: {SETTINGS.shared.packages.map((p) => `${p.days}d ${inr(p.price)}`).join(' · ')}</T>
      <Button title="Save prices" disabled={soloErr || offerErr || statErr} onPress={() => { set({ prices: { ...prices, [id]: { solo: +solo, soloOffer: offer ? +offer : undefined, staticDaily: +stat, classifiedDaily: +cls } } }); toast('Prices saved · live for customers'); }} />
    </View>
  );
}

export default function VehicleDetail() {
  const { id, tab } = useLocalSearchParams<{ id: string; tab?: string }>();
  const v = vehicleById(id);
  const [t, setT] = useState<'avail' | 'slots' | 'prices'>((tab as 'avail') ?? 'avail');
  return (
    <Screen header={<Header title={v.name} sub={`${v.code} · ${cityById(v.cityId).name} · ${v.model}`} />}>
      <Animated.View entering={FadeInDown} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 14 }}>
        {v.areas.map((a) => (
          <View key={a} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: C.card, borderWidth: 1, borderColor: C.line, borderRadius: 99, paddingHorizontal: 9, paddingVertical: 4 }}>
            <MapPin size={11} color={C.greenDark} />
            <T v="caption">{a}</T>
          </View>
        ))}
      </Animated.View>
      <Segmented options={[{ key: 'avail', label: 'Availability' }, { key: 'slots', label: 'Packages' }, { key: 'prices', label: 'Prices' }]} value={t} onChange={setT} />
      <Animated.View key={t} entering={FadeInDown.springify().damping(16)} style={{ marginTop: 14 }}>
        {t === 'avail' ? <Availability id={id} /> : t === 'slots' ? <Slots id={id} /> : <Prices id={id} />}
      </Animated.View>
    </Screen>
  );
}
