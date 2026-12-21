import React, { useState } from 'react';
import { View } from 'react-native';
import Animated, { FadeInLeft, FadeInRight, ZoomIn } from 'react-native-reanimated';
import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import { TODAY, monthLabel, parseDate, toISO } from '@sisdial/core';
import { C, F, R } from './theme';
import { T, Tap } from './primitives';

export type DayState = 'open' | 'booked' | 'blocked' | 'past' | 'full' | 'breakdown';

export function Calendar({ getState, selected, onPress, renderBadge, accent = C.green, dark, legend = true, minMonth }: {
  getState: (date: string) => DayState;
  selected: Set<string>;
  onPress: (date: string) => void;
  renderBadge?: (date: string) => React.ReactNode;
  accent?: string;
  dark?: boolean;
  legend?: boolean;
  minMonth?: string;
}) {
  const t = parseDate(TODAY);
  const [ym, setYm] = useState<[number, number]>([t.getFullYear(), t.getMonth()]);
  const [dir, setDir] = useState<1 | -1>(1);
  const [y, m] = ym;
  const first = new Date(y, m, 1);
  const startPad = (first.getDay() + 6) % 7; // Monday first
  const daysIn = new Date(y, m + 1, 0).getDate();
  const cells: (string | null)[] = [...Array(startPad).fill(null), ...Array.from({ length: daysIn }, (_, i) => toISO(new Date(y, m, i + 1)))];
  while (cells.length % 7) cells.push(null);
  const canPrev = minMonth ? `${y}-${String(m + 1).padStart(2, '0')}` > minMonth.slice(0, 7) : y * 12 + m > t.getFullYear() * 12 + t.getMonth();
  const go = (d: 1 | -1) => { setDir(d); setYm(([yy, mm]) => (mm + d < 0 ? [yy - 1, 11] : mm + d > 11 ? [yy + 1, 0] : [yy, mm + d])); };
  const fg = dark ? C.white : C.ink;
  const sub = dark ? C.mutedDark : C.muted;

  return (
    <View>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <Tap onPress={() => canPrev && go(-1)} style={{ width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', opacity: canPrev ? 1 : 0.3, backgroundColor: dark ? C.ink3 : '#ECEAE2' }}>
          <ChevronLeft size={18} color={fg} />
        </Tap>
        <T v="h3" c={fg}>{monthLabel(y, m)}</T>
        <Tap onPress={() => go(1)} style={{ width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: dark ? C.ink3 : '#ECEAE2' }}>
          <ChevronRight size={18} color={fg} />
        </Tap>
      </View>
      <View style={{ flexDirection: 'row', marginBottom: 6 }}>
        {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
          <T key={i} v="caption" c={sub} style={{ flex: 1, textAlign: 'center' }}>{d}</T>
        ))}
      </View>
      <Animated.View key={`${y}-${m}`} entering={(dir > 0 ? FadeInRight : FadeInLeft).duration(260)} style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {cells.map((d, i) => {
          if (!d) return <View key={i} style={{ width: `${100 / 7}%`, aspectRatio: 1 }} />;
          const st = getState(d);
          const sel = selected.has(d);
          const disabled = st === 'past' || st === 'blocked' || st === 'booked' || st === 'full';
          const isToday = d === TODAY;
          const bg = sel ? accent : st === 'breakdown' ? C.redSoft : st === 'blocked' ? (dark ? '#2A2023' : '#F1ECEC') : 'transparent';
          return (
            <View key={d} style={{ width: `${100 / 7}%`, aspectRatio: 1, padding: 2.5 }}>
              <Tap
                onPress={() => onPress(d)}
                scaleTo={0.86}
                style={{ flex: 1, borderRadius: R.sm, alignItems: 'center', justifyContent: 'center', backgroundColor: bg, borderWidth: isToday && !sel ? 1.5 : 0, borderColor: accent }}
              >
                {sel ? <Animated.View entering={ZoomIn.springify().damping(12)} style={{ position: 'absolute', inset: 0, borderRadius: R.sm, backgroundColor: accent } as object} /> : null}
                <T
                  style={{
                    fontFamily: sel ? F.display : F.bodyMed, fontSize: 14.5, color: sel ? C.ink : disabled ? (dark ? '#555A62' : '#B9B6AC') : fg,
                    textDecorationLine: st === 'booked' || st === 'full' ? 'line-through' : 'none',
                  }}
                >
                  {parseDate(d).getDate()}
                </T>
                {renderBadge ? renderBadge(d) : st === 'open' && !sel ? <View style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: accent, marginTop: 2 }} /> : null}
              </Tap>
            </View>
          );
        })}
      </Animated.View>
      {legend ? (
        <View style={{ flexDirection: 'row', gap: 14, marginTop: 10, flexWrap: 'wrap' }}>
          {[[accent, 'Open'], [sub, 'Booked / full'], [C.red, 'Closed']].map(([c, l]) => (
            <View key={l} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: c }} />
              <T v="caption" c={sub}>{l}</T>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}
