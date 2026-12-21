import React, { useEffect, useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { router } from 'expo-router';
import Animated, {
  Easing, FadeIn, FadeInDown, FadeInRight, FadeOutLeft, LinearTransition, runOnJS, useAnimatedStyle, useSharedValue, withSpring, withTiming, ZoomIn,
} from 'react-native-reanimated';
import { CalendarDays, Check, Clock, Image as ImageIcon, MapPin, Newspaper, ShoppingBag, Sparkles, Tv, Users } from 'lucide-react-native';
import {
  PRODUCTS, SETTINGS, TODAY, addDays, canBook, cityById, inr, priceFor, rangeLabel, rangeOpen, readySlots, sharedLeft, vehicleById, type ProductCode, type ReadySlot,
} from '@sisdial/core';
import { Button, C, Calendar, F, Header, PRODUCT_COLORS, R, Screen, T, Tap, shadow, useInsets, useToast, type DayState } from '@sisdial/ui';
import { useApp } from '../store';

const ICONS: Record<ProductCode, typeof Tv> = { shared: Users, solo: Tv, static: ImageIcon, classified: Newspaper };

function ProductCard({ p, active, onPress, from }: { p: ProductCode; active: boolean; onPress: () => void; from: string }) {
  const I = ICONS[p];
  const col = PRODUCT_COLORS[p];
  const s = useSharedValue(active ? 1 : 0);
  useEffect(() => { s.value = withSpring(active ? 1 : 0, { damping: 14 }); }, [active]);
  const a = useAnimatedStyle(() => ({ transform: [{ scale: 1 + s.value * 0.02 }], borderColor: active ? C.ink : C.line }));
  return (
    <Tap onPress={onPress} style={{ width: '48.5%' }} scaleTo={0.95}>
      <Animated.View style={[{ borderRadius: R.lg, padding: 14, backgroundColor: active ? C.ink : C.card, borderWidth: 1.5, minHeight: 132 }, active ? shadow(3) : shadow(1), a]}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <View style={{ width: 38, height: 38, borderRadius: 12, backgroundColor: active ? col.solid : col.bg, alignItems: 'center', justifyContent: 'center' }}>
            <I size={19} color={active ? C.ink : col.fg} />
          </View>
          {active ? (
            <Animated.View entering={ZoomIn.springify().damping(10)} style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: C.green, alignItems: 'center', justifyContent: 'center' }}>
              <Check size={14} color={C.ink} strokeWidth={3} />
            </Animated.View>
          ) : (
            <T v="caption" c={C.muted}>{PRODUCTS[p].slot}</T>
          )}
        </View>
        <T v="title" c={active ? C.white : C.ink} style={{ marginTop: 12, fontFamily: F.heading, fontSize: 16 }}>{PRODUCTS[p].name}</T>
        <T v="caption" c={active ? C.mutedDark : C.muted} style={{ marginTop: 2 }} numberOfLines={2}>{PRODUCTS[p].tagline}</T>
        <T v="caption" c={active ? C.green : C.greenDark} style={{ marginTop: 6, fontFamily: F.bodySemi }}>{from}</T>
      </Animated.View>
    </Tap>
  );
}

function SlotCard({ s, active, onPress, left }: { s: ReadySlot; active: boolean; onPress: () => void; left?: number }) {
  const perDay = Math.round(s.price / s.days);
  return (
    <Tap onPress={onPress} scaleTo={0.97}>
      <Animated.View layout={LinearTransition.springify()} style={[{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: R.lg, backgroundColor: active ? '#F3F9E8' : C.card, borderWidth: 1.5, borderColor: active ? C.green : C.line }, shadow(1)]}>
        <View style={{ width: 54, height: 58, borderRadius: 14, backgroundColor: active ? C.green : C.paper, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: active ? C.green : C.line }}>
          <T style={{ fontFamily: F.display, fontSize: 22, lineHeight: 24, color: C.ink }}>{s.days}{s.bonusDays ? <T style={{ fontFamily: F.display, fontSize: 13, color: C.greenDark }}>+{s.bonusDays}</T> : null}</T>
          <T v="caption" c={C.muted} style={{ fontSize: 10 }}>days</T>
        </View>
        <View style={{ flex: 1 }}>
          <T v="title">{s.label}</T>
          <T v="small" c={C.muted}>{rangeLabel(s.start, s.end)}</T>
          <View style={{ flexDirection: 'row', gap: 6, marginTop: 5, flexWrap: 'wrap' }}>
            {s.mrp ? <View style={{ backgroundColor: C.greenSoft, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 }}><T v="caption" c={C.greenDark}>Save {inr(s.mrp - s.price)}</T></View> : null}
            {s.bonusDays ? <View style={{ backgroundColor: C.greenSoft, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 }}><T v="caption" c={C.greenDark}>Day {s.days + 1} free</T></View> : null}
            {left !== undefined && left <= 5 ? <View style={{ backgroundColor: C.amberSoft, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 }}><T v="caption" c="#8A5B00">{left} slots left</T></View> : null}
          </View>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          {s.mrp ? <T v="caption" c={C.muted} style={{ textDecorationLine: 'line-through' }}>{inr(s.mrp)}</T> : null}
          <T v="num" style={{ fontSize: 17 }}>{inr(s.price)}</T>
          <T v="caption" c={C.muted}>{inr(perDay)}/day</T>
        </View>
      </Animated.View>
    </Tap>
  );
}

export default function Book() {
  const ins = useInsets();
  const toast = useToast();
  const selected = useApp((s) => s.selected);
  const addToCart = useApp((s) => s.addToCart);
  const cartCount = useApp((s) => s.cart.length);
  const [idx, setIdx] = useState(0);
  const vid = selected[idx];
  const v = vid ? vehicleById(vid) : null;
  const [product, setProduct] = useState<ProductCode>('shared');
  const [slot, setSlot] = useState<ReadySlot | null>(null);
  const [custom, setCustom] = useState(false);
  const [dates, setDates] = useState<Set<string>>(new Set());
  const [box, setBox] = useState({ w: 390, h: 800 });

  // flying chip
  const fly = useSharedValue(0);
  const [flying, setFlying] = useState<string | null>(null);
  const flyS = useAnimatedStyle(() => ({
    opacity: fly.value < 0.9 ? 1 : (1 - fly.value) * 10,
    transform: [
      { translateX: fly.value * (box.w / 2 - 50) },
      { translateY: -fly.value * (box.h - 150) + Math.sin(fly.value * Math.PI) * -60 },
      { scale: 1 - fly.value * 0.7 },
    ],
  }));

  useEffect(() => { setSlot(null); setDates(new Set()); setCustom(false); }, [product, idx]);
  useEffect(() => { setProduct('shared'); }, [idx]);

  if (!v) {
    return (
      <Screen header={<Header title="Book" />}>
        <T v="body" c={C.muted}>No vehicle selected. Go back to the map and tap a pin.</T>
      </Screen>
    );
  }
  const city = cityById(v.cityId);
  const slots = product === 'shared' || product === 'classified' ? readySlots(v.id, product) : [];
  const sortedDates = [...dates].sort();

  const getState = (d: string): DayState => {
    if (d < TODAY) return 'past';
    if (!canBook(v.id, product, d)) return 'booked';
    return 'open';
  };

  const onDay = (d: string) => {
    if (getState(d) !== 'open') return toast('That date is not available', 'warn');
    if (product === 'solo') {
      const n = new Set(dates);
      n.has(d) ? n.delete(d) : n.add(d);
      setDates(n);
    } else if (product === 'static' || product === 'classified') {
      const len = product === 'static' ? SETTINGS.static.days : SETTINGS.classified.days + SETTINGS.classified.bonusDays;
      if (!rangeOpen(v.id, product, d, len)) return toast(`Some of the ${len} days from ${rangeLabel(d, d)} are taken`, 'warn');
      setSlot(null);
      setDates(new Set(Array.from({ length: len }, (_, i) => addDays(d, i))));
    } else {
      // shared short run: tap start, then end
      if (dates.size !== 1) return setDates(new Set([d]));
      const start = sortedDates[0];
      if (d < start) return setDates(new Set([d]));
      const len = Math.round((new Date(d).getTime() - new Date(start).getTime()) / 86400000) + 1;
      if (len >= 10) return toast('10 days or more? Pick a package above — it is cheaper', 'warn');
      if (!rangeOpen(v.id, 'shared', start, len)) return toast('Some days in that range are full', 'warn');
      setDates(new Set(Array.from({ length: len }, (_, i) => addDays(start, i))));
    }
  };

  // price
  let price = 0;
  let mrp: number | undefined;
  let days = 0;
  let bonus = 0;
  let start = '';
  let end = '';
  if (slot) { price = slot.price; mrp = slot.mrp; days = slot.days; bonus = slot.bonusDays; start = slot.start; end = slot.end; }
  else if (sortedDates.length) {
    start = sortedDates[0];
    end = sortedDates[sortedDates.length - 1];
    if (product === 'solo') { const p = priceFor(v.id, 'solo', sortedDates.length); price = p.price; mrp = p.mrp; days = sortedDates.length; }
    else if (product === 'static') { price = priceFor(v.id, 'static').price; days = SETTINGS.static.days; }
    else if (product === 'classified') { price = priceFor(v.id, 'classified').price; days = 5; bonus = 1; }
    else { price = SETTINGS.shared.dailyPrice * sortedDates.length; days = sortedDates.length; }
  }
  const ready = price > 0;

  const add = () => {
    addToCart({ id: `${v.id}-${product}-${Date.now()}`, vehicleId: v.id, product, start, end, dates: sortedDates.length ? sortedDates : [], days, bonusDays: bonus, price, mrp, creative: null });
    setFlying(inr(price));
    fly.value = 0;
    fly.value = withTiming(1, { duration: 750, easing: Easing.inOut(Easing.cubic) }, (f) => {
      if (!f) return;
      runOnJS(setFlying)(null);
      runOnJS(next)();
    });
  };
  function next() {
    if (idx < selected.length - 1) setIdx(idx + 1);
    else router.replace('/cart');
  }

  const fromLabel = (p: ProductCode) => {
    if (p === 'shared') return `From ${inr(SETTINGS.shared.packages[2].price / 25)}/day`;
    const pr = priceFor(v.id, p);
    return `${inr(pr.price)} ${pr.unit}`;
  };

  return (
    <View style={{ flex: 1 }} onLayout={(e) => setBox({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}>
      <Screen
        header={
          <View>
            <Header
              title={v.name}
              sub={`${city.name} · Location ${idx + 1} of ${selected.length}`}
              onBack={() => (idx > 0 ? setIdx(idx - 1) : router.back())}
              right={
                <Tap onPress={() => cartCount && router.push('/cart')} style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: cartCount ? C.green : C.card, borderWidth: 1, borderColor: cartCount ? C.green : C.line, alignItems: 'center', justifyContent: 'center' }}>
                  <ShoppingBag size={19} color={C.ink} />
                  {cartCount ? <Animated.View key={cartCount} entering={ZoomIn.springify().damping(7)} style={{ position: 'absolute', top: -3, right: -3, width: 18, height: 18, borderRadius: 9, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center' }}><T style={{ fontFamily: F.display, fontSize: 10, color: C.green }}>{cartCount}</T></Animated.View> : null}
                </Tap>
              }
            />
            <View style={{ flexDirection: 'row', gap: 4, paddingHorizontal: 16, paddingBottom: 6 }}>
              {selected.map((_, i) => (
                <View key={i} style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: C.line, overflow: 'hidden' }}>
                  <Animated.View layout={LinearTransition} style={{ height: 4, width: i < idx ? '100%' : i === idx ? '50%' : '0%', backgroundColor: C.green }} />
                </View>
              ))}
            </View>
          </View>
        }
        footer={
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            <View style={{ flex: 1 }}>
              {ready ? (
                <Animated.View key={price} entering={FadeIn}>
                  <T v="caption" c={C.muted}>{days}{bonus ? `+${bonus}` : ''} {days === 1 ? 'day' : 'days'} · {rangeLabel(start, end)}</T>
                  <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6 }}>
                    <T v="num" style={{ fontSize: 22 }}>{inr(price)}</T>
                    {mrp ? <T v="small" c={C.muted} style={{ textDecorationLine: 'line-through' }}>{inr(mrp)}</T> : null}
                  </View>
                  <T v="caption" c={C.muted}>+ 18% GST at checkout</T>
                </Animated.View>
              ) : (
                <T v="small" c={C.muted}>{PRODUCTS[product].picker === 'slots' && !custom ? 'Choose a package' : 'Pick your dates'}</T>
              )}
            </View>
            <Button title={idx < selected.length - 1 ? 'Add & next' : 'Add to cart'} full={false} disabled={!ready} onPress={add} />
          </View>
        }
      >
        <Animated.View key={v.id} entering={FadeInRight.springify().damping(16)}>
          <View style={{ backgroundColor: C.ink, borderRadius: R.lg, padding: 14, gap: 10 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <MapPin size={15} color={C.green} />
              <T v="caption" c={C.mutedDark}>Areas covered</T>
              <View style={{ flex: 1 }} />
              <Clock size={13} color={C.mutedDark} />
              <T v="caption" c={C.mutedDark}>LED {SETTINGS.ledHours[city.tier]}</T>
            </View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
              {v.areas.map((a) => <View key={a} style={{ backgroundColor: C.ink3, borderRadius: 99, paddingHorizontal: 9, paddingVertical: 4 }}><T v="caption" c="#DDE6CF">{a}</T></View>)}
            </View>
          </View>

          <T v="h3" style={{ marginTop: 20, marginBottom: 10 }}>Choose ad type</T>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 10 }}>
            {(['shared', 'solo', 'static', 'classified'] as ProductCode[]).map((p) => <ProductCard key={p} p={p} active={product === p} onPress={() => setProduct(p)} from={fromLabel(p)} />)}
          </View>

          <Animated.View key={product} entering={FadeInDown.springify().damping(16)} exiting={FadeOutLeft.duration(120)}>
            {(product === 'shared' || product === 'classified') && (
              <>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 22, marginBottom: 10 }}>
                  <T v="h3">{product === 'shared' ? 'Ready packages' : 'Ready slots · 5 + 1 days'}</T>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}><Sparkles size={13} color={C.greenDark} /><T v="caption" c={C.greenDark}>Set by the franchise</T></View>
                </View>
                {product === 'shared' ? (
                  <T v="small" c={C.muted} style={{ marginBottom: 10 }}>Up to 10 brands share this vehicle each evening. Your 30-second ad plays 60 times a night.</T>
                ) : (
                  <T v="small" c={C.muted} style={{ marginBottom: 10 }}>For bikes, cars, plots, to-let and rentals. Pay for 5 evenings, the 6th is free.</T>
                )}
                <View style={{ gap: 10 }}>
                  {slots.map((s, i) => (
                    <Animated.View key={s.id} entering={FadeInDown.delay(i * 70).springify()}>
                      <SlotCard s={s} active={slot?.id === s.id} onPress={() => { setSlot(s); setDates(new Set()); setCustom(false); }} left={product === 'shared' ? sharedLeft(v.id, s.start, s.days) : undefined} />
                    </Animated.View>
                  ))}
                </View>
                <Tap onPress={() => { setCustom(!custom); setSlot(null); setDates(new Set()); }} style={{ marginTop: 12, flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14, borderRadius: R.lg, borderWidth: 1.5, borderStyle: 'dashed', borderColor: custom ? C.green : '#CFCBBE' }}>
                  <CalendarDays size={19} color={C.greenDark} />
                  <View style={{ flex: 1 }}>
                    <T v="title">{product === 'shared' ? 'Short run? Pick your own dates' : 'Pick another start date'}</T>
                    <T v="caption" c={C.muted}>{product === 'shared' ? `1–9 days at ${inr(SETTINGS.shared.dailyPrice)}/day` : 'We add the free 6th day automatically'}</T>
                  </View>
                </Tap>
              </>
            )}
            {(product === 'solo' || product === 'static' || custom) && (
              <Animated.View entering={FadeInDown.springify()} style={{ marginTop: 18 }}>
                <T v="h3" style={{ marginBottom: 4 }}>{product === 'solo' ? 'Pick your evenings' : product === 'static' ? 'Pick a start date' : product === 'classified' ? 'Pick a start date' : 'Tap a start and an end date'}</T>
                <T v="small" c={C.muted} style={{ marginBottom: 12 }}>
                  {product === 'solo'
                    ? 'Only your ad plays all evening. Choose any days, even just one (birthday, anniversary, launch).'
                    : product === 'static'
                      ? `Your banner runs ${SETTINGS.static.days} days in the daytime. We highlight the full run.`
                      : 'Greyed days are full or closed.'}
                </T>
                <View style={[{ backgroundColor: C.card, borderRadius: R.lg, padding: 14, borderWidth: 1, borderColor: C.line }, shadow(1)]}>
                  <Calendar getState={getState} selected={dates} onPress={onDay} accent={PRODUCT_COLORS[product].solid} />
                </View>
                {product === 'solo' && priceFor(v.id, 'solo').mrp ? (
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 10, backgroundColor: C.greenSoft, padding: 12, borderRadius: R.md }}>
                    <Sparkles size={16} color={C.greenDark} />
                    <T v="small" c={C.greenDark} style={{ flex: 1 }}>Offer: {inr(priceFor(v.id, 'solo').price)} instead of {inr(priceFor(v.id, 'solo').mrp!)} per evening</T>
                  </View>
                ) : null}
              </Animated.View>
            )}
          </Animated.View>
        </Animated.View>
      </Screen>
      {flying ? (
        <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: box.w / 2 - 60, top: box.h - 140, width: 120, height: 44, borderRadius: 22, backgroundColor: C.green, alignItems: 'center', justifyContent: 'center', zIndex: 99 }, shadow(3, '#4A7A1E'), flyS]}>
          <T v="title" style={{ fontFamily: F.display }}>{flying}</T>
        </Animated.View>
      ) : null}
    </View>
  );
}
