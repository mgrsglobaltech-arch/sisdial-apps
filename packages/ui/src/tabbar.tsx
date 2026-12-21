import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { C, F, shadow } from './theme';
import { T, Tap } from './primitives';
import { useInsets } from './layout';
import { useSheetOpen } from './effects';

type Icon = React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;

/** Floating dark tab bar with a springy green highlight. Works with expo-router <Tabs tabBar>. */
export function FloatingTabBar({ state, onTab, items }: { state: { index: number; routes: { key: string; name: string }[] }; onTab: (routeKey: string) => void; items: Record<string, { label: string; icon: Icon; badge?: number }> }) {
  const ins = useInsets();
  const [w, setW] = useState(0);
  const n = state.routes.length;
  const seg = (w - 12) / n;
  const x = useSharedValue(0);
  useEffect(() => { x.value = withSpring(state.index * seg, { damping: 17, stiffness: 200, mass: 0.8 }); }, [state.index, seg]);
  const blob = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  const hidden = useSheetOpen();
  const hide = useSharedValue(0);
  useEffect(() => { hide.value = withSpring(hidden ? 1 : 0, { damping: 18, stiffness: 180 }); }, [hidden]);
  const wrap = useAnimatedStyle(() => ({ transform: [{ translateY: hide.value * 130 }], opacity: 1 - hide.value * 0.6 }));
  return (
    <Animated.View pointerEvents="box-none" style={[{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 14, paddingBottom: ins.bottom + 8 }, wrap]}>
      <View onLayout={(e) => setW(e.nativeEvent.layout.width)} style={[{ flexDirection: 'row', backgroundColor: C.ink, borderRadius: 30, padding: 6, borderWidth: 1, borderColor: '#2A2E35' }, shadow(3, '#000')]}>
        {w > 0 && <Animated.View style={[{ position: 'absolute', top: 6, left: 6, bottom: 6, width: seg, borderRadius: 24, backgroundColor: C.green }, blob]} />}
        {state.routes.map((r, i) => {
          const it = items[r.name];
          if (!it) return null;
          const on = i === state.index;
          const I = it.icon;
          return (
            <Tap key={r.key} onPress={() => onTab(r.key)} style={{ flex: 1, height: 52, alignItems: 'center', justifyContent: 'center', gap: 2 }} scaleTo={0.9}>
              <View>
                <I size={21} color={on ? C.ink : '#A7ACB3'} strokeWidth={on ? 2.4 : 2} />
                {it.badge ? (
                  <View style={{ position: 'absolute', top: -5, right: -9, minWidth: 16, height: 16, borderRadius: 8, backgroundColor: on ? C.ink : C.green, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 3 }}>
                    <T style={{ fontFamily: F.display, fontSize: 9.5, color: on ? C.green : C.ink }}>{it.badge}</T>
                  </View>
                ) : null}
              </View>
              <T style={{ fontFamily: on ? F.bodySemi : F.bodyMed, fontSize: 10.5, color: on ? C.ink : '#A7ACB3' }}>{it.label}</T>
            </Tap>
          );
        })}
      </View>
    </Animated.View>
  );
}
