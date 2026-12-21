import React, { createContext, useContext } from 'react';
import { Platform, ScrollView, View, useWindowDimensions, type ScrollViewProps, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { ChevronLeft, Signal, Wifi, BatteryFull } from 'lucide-react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { C, F, R, shadow } from './theme';
import { T, Tap } from './primitives';
import { Mark, Wordmark } from './brand';
import { DotGrid } from './effects';

type Insets = { top: number; bottom: number };
const InsetsCtx = createContext<Insets | null>(null);

export function useInsets(): Insets {
  const framed = useContext(InsetsCtx);
  const real = useSafeAreaInsets();
  return framed ?? { top: Math.max(real.top, Platform.OS === 'web' ? 10 : 0), bottom: Math.max(real.bottom, Platform.OS === 'web' ? 8 : 0) };
}

/* ---------------------------- Phone frame ---------------------------- */
function StatusBar({ dark }: { dark?: boolean }) {
  const col = dark ? '#FFFFFF' : C.ink;
  return (
    <View pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 46, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 30, paddingTop: 6, zIndex: 200 }}>
      <T style={{ fontFamily: F.bodySemi, fontSize: 14.5, color: col }}>9:41</T>
      <View style={{ position: 'absolute', left: '50%', top: 10, marginLeft: -58, width: 116, height: 32, borderRadius: 18, backgroundColor: '#000' }} />
      <View style={{ flexDirection: 'row', gap: 5, alignItems: 'center' }}>
        <Signal size={15} color={col} />
        <Wifi size={15} color={col} />
        <BatteryFull size={20} color={col} />
      </View>
    </View>
  );
}

export function DemoBadge({ top = 0 }: { top?: number }) {
  return (
    <View pointerEvents="none" style={{ position: 'absolute', top, alignSelf: 'center', left: 0, right: 0, alignItems: 'center', zIndex: 300 }}>
      <View style={{ backgroundColor: C.green, paddingHorizontal: 10, paddingVertical: 2, borderBottomLeftRadius: 8, borderBottomRightRadius: 8 }}>
        <T v="label" c={C.ink} style={{ fontSize: 9, letterSpacing: 2 }}>Demo</T>
      </View>
    </View>
  );
}

const StatusCtx = createContext<(dark: boolean) => void>(() => {});
export const useStatusBarDark = () => useContext(StatusCtx);

/**
 * On a desktop browser the app is shown inside a phone, beside a short description, so the
 * client can present it. On a phone the app fills the screen.
 */
export function PhoneFrame({ children, app, tagline, points, accent = C.green }: { children: React.ReactNode; app: string; tagline: string; points: string[]; accent?: string }) {
  const { width, height } = useWindowDimensions();
  const [dark, setDark] = React.useState(true);
  if (Platform.OS !== 'web' || width < 560) {
    return (
      <StatusCtx.Provider value={() => {}}>
        <View style={{ flex: 1 }}>{children}<DemoBadge /></View>
      </StatusCtx.Provider>
    );
  }
  const ph = Math.min(844, height - 48);
  const pw = Math.round(ph * (390 / 844));
  const wide = width >= 980;
  return (
    <StatusCtx.Provider value={setDark}>
      <View style={{ flex: 1, backgroundColor: C.night, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 72 }}>
        <DotGrid opacity={0.07} gap={18} />
        <View pointerEvents="none" style={{ position: 'absolute', width: 700, height: 700, borderRadius: 400, backgroundColor: accent, opacity: 0.07, left: wide ? width / 2 - 120 : width / 2 - 350, top: height / 2 - 350, filter: 'blur(60px)' } as ViewStyle} />
        {wide && (
          <Animated.View entering={FadeIn.duration(800)} style={{ width: 360 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 28 }}>
              <Mark size={44} />
              <Wordmark size={30} dark sub="GROUP" />
            </View>
            <T v="label" c={accent} style={{ letterSpacing: 3 }}>Interactive demo</T>
            <T style={{ fontFamily: F.display, fontSize: 44, lineHeight: 48, color: C.white, letterSpacing: -1.5, marginTop: 10 }}>{app}</T>
            <T v="body" c={C.mutedDark} style={{ fontSize: 16, lineHeight: 24, marginTop: 14 }}>{tagline}</T>
            <View style={{ marginTop: 26, gap: 12 }}>
              {points.map((p) => (
                <View key={p} style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
                  <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: accent }} />
                  <T v="body" c="#D5D8DC">{p}</T>
                </View>
              ))}
            </View>
            <T v="small" c="#6E737B" style={{ marginTop: 34 }}>Sample data · prices and places are placeholders until confirmed.</T>
          </Animated.View>
        )}
        <View style={[{ width: pw + 24, height: ph + 24, borderRadius: 62, backgroundColor: '#050607', padding: 12, borderWidth: 1.5, borderColor: '#2E3238' }, shadow(3, '#000')]}>
          <View style={{ flex: 1, borderRadius: 50, overflow: 'hidden', backgroundColor: C.paper, transform: [{ translateZ: 0 }] as never }}>
            <InsetsCtx.Provider value={{ top: 50, bottom: 22 }}>
              {children}
              <StatusBar dark={dark} />
              <DemoBadge />
              <View pointerEvents="none" style={{ position: 'absolute', bottom: 7, left: '50%', marginLeft: -66, width: 132, height: 5, borderRadius: 3, backgroundColor: dark ? '#FFFFFF' : C.ink, opacity: 0.85, zIndex: 200 }} />
            </InsetsCtx.Provider>
          </View>
        </View>
      </View>
    </StatusCtx.Provider>
  );
}

/* ------------------------------ Header ------------------------------ */
export function Header({ title, sub, dark, right, back = true, onBack, transparent }: { title?: string; sub?: string; dark?: boolean; right?: React.ReactNode; back?: boolean; onBack?: () => void; transparent?: boolean }) {
  const ins = useInsets();
  const setDark = useStatusBarDark();
  React.useEffect(() => { setDark(!!dark); }, [dark]);
  return (
    <View style={{ paddingTop: ins.top + 6, paddingHorizontal: 16, paddingBottom: 10, backgroundColor: transparent ? 'transparent' : dark ? C.ink : C.paper, flexDirection: 'row', alignItems: 'center', gap: 12, zIndex: 5 }}>
      {back ? (
        <Tap onPress={onBack ?? (() => (router.canGoBack() ? router.back() : router.replace('/')))} style={[{ width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center', backgroundColor: dark ? C.ink3 : C.card, borderWidth: 1, borderColor: dark ? C.lineDark : C.line }]}>
          <ChevronLeft size={22} color={dark ? C.white : C.ink} />
        </Tap>
      ) : null}
      <View style={{ flex: 1 }}>
        {title ? <T v="h2" c={dark ? C.white : C.ink} numberOfLines={1}>{title}</T> : null}
        {sub ? <T v="small" c={dark ? C.mutedDark : C.muted} numberOfLines={1}>{sub}</T> : null}
      </View>
      {right}
    </View>
  );
}

export function Screen({ children, dark, header, footer, scroll = true, contentStyle, ...p }: ScrollViewProps & { children: React.ReactNode; dark?: boolean; header?: React.ReactNode; footer?: React.ReactNode; scroll?: boolean; contentStyle?: StyleProp<ViewStyle> }) {
  const ins = useInsets();
  const setDark = useStatusBarDark();
  React.useEffect(() => { if (!header) setDark(!!dark); }, [dark, header]);
  return (
    <View style={{ flex: 1, backgroundColor: dark ? C.ink : C.paper }}>
      {header}
      {scroll ? (
        <ScrollView {...p} showsVerticalScrollIndicator={false} contentContainerStyle={[{ padding: 16, paddingBottom: footer ? 120 : ins.bottom + 100, paddingTop: header ? 8 : ins.top + 8 }, contentStyle]}>
          {children}
        </ScrollView>
      ) : (
        <View style={[{ flex: 1 }, contentStyle]}>{children}</View>
      )}
      {footer ? (
        <View style={[{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: 16, paddingBottom: ins.bottom + 12, backgroundColor: dark ? C.ink2 : C.card, borderTopWidth: 1, borderColor: dark ? C.lineDark : C.line, borderTopLeftRadius: R.xl, borderTopRightRadius: R.xl }, shadow(3)]}>
          {footer}
        </View>
      ) : null}
    </View>
  );
}

export function SectionTitle({ title, action, onAction, dark, style }: { title: string; action?: string; onAction?: () => void; dark?: boolean; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 22, marginBottom: 10 }, style]}>
      <T v="h3" c={dark ? C.white : C.ink}>{title}</T>
      {action ? <Tap onPress={onAction}><T v="title" c={dark ? C.green : C.greenDark} style={{ fontSize: 13.5 }}>{action}</T></Tap> : null}
    </View>
  );
}
