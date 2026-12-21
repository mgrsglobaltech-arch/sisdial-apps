import React, { useEffect, useRef, useState } from 'react';
import { TextInput, View } from 'react-native';
import Animated, { FadeInRight, FadeOutLeft, useAnimatedStyle, useSharedValue, withSequence, withTiming, ZoomIn } from 'react-native-reanimated';
import { ArrowRight, ShieldCheck } from 'lucide-react-native';
import { C, F, R, shadow } from './theme';
import { Button, Field, T, Tap } from './primitives';
import { DotGrid } from './effects';
import { useInsets, useStatusBarDark } from './layout';
import { Mark, Wordmark } from './brand';

export function OtpBoxes({ value, onChange, error }: { value: string; onChange: (v: string) => void; error: boolean }) {
  const ref = useRef<React.ComponentRef<typeof TextInput>>(null);
  const shake = useSharedValue(0);
  useEffect(() => { if (error) shake.value = withSequence(withTiming(-10, { duration: 50 }), withTiming(10, { duration: 50 }), withTiming(-6, { duration: 50 }), withTiming(0, { duration: 50 })); }, [error]);
  const a = useAnimatedStyle(() => ({ transform: [{ translateX: shake.value }] }));
  return (
    <Tap onPress={() => ref.current?.focus()} haptic={false} scaleTo={1}>
      <Animated.View style={[{ flexDirection: 'row', gap: 9 }, a]}>
        {Array.from({ length: 6 }).map((_, i) => {
          const ch = value[i];
          const active = i === value.length;
          return (
            <View key={i} style={[{ flex: 1, aspectRatio: 0.86, borderRadius: R.md, borderWidth: 1.8, borderColor: error ? C.red : active ? C.green : ch ? C.ink : C.line, backgroundColor: C.card, alignItems: 'center', justifyContent: 'center' }, active && shadow(2, '#4A7A1E')]}>
              {ch ? <Animated.View entering={ZoomIn.springify().damping(11)}><T style={{ fontFamily: F.display, fontSize: 24 }}>{ch}</T></Animated.View> : active ? <View style={{ width: 2, height: 22, backgroundColor: C.green }} /> : null}
            </View>
          );
        })}
      </Animated.View>
      <TextInput ref={ref} value={value} onChangeText={(t) => onChange(t.replace(/\D/g, '').slice(0, 6))} keyboardType="number-pad" autoFocus style={{ position: 'absolute', opacity: 0, height: 1, width: 1 }} />
    </Tap>
  );
}

/** Phone + OTP login used by the Franchise and Driver apps. */
export function PhoneLogin({ role, title, note, art, demoPhone, onDone }: { role: string; title: string; note: string; art: React.ReactNode; demoPhone: string; onDone: () => void }) {
  const ins = useInsets();
  const setDark = useStatusBarDark();
  useEffect(() => setDark(true), []);
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [err, setErr] = useState(false);
  useEffect(() => {
    if (otp.length !== 6) return;
    if (otp === '123456') setTimeout(onDone, 350);
    else { setErr(true); setTimeout(() => { setErr(false); setOtp(''); }, 700); }
  }, [otp]);
  const autoFill = () => '123456'.split('').forEach((_, i) => setTimeout(() => setOtp('123456'.slice(0, i + 1)), i * 120));
  return (
    <View style={{ flex: 1, backgroundColor: C.paper }}>
      <View style={{ backgroundColor: C.night, paddingTop: ins.top + 14, paddingHorizontal: 22, paddingBottom: 30, borderBottomLeftRadius: 34, borderBottomRightRadius: 34, overflow: 'hidden' }}>
        <DotGrid opacity={0.09} />
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Mark size={22} />
          <Wordmark size={17} dark />
          <View style={{ backgroundColor: C.green, borderRadius: 6, paddingHorizontal: 7, paddingVertical: 2, marginLeft: 4 }}><T v="label" c={C.ink} style={{ fontSize: 9.5 }}>{role}</T></View>
        </View>
        <View style={{ alignItems: 'center', marginVertical: 18 }}>{art}</View>
        <T style={{ fontFamily: F.display, fontSize: 28, lineHeight: 32, color: C.white, letterSpacing: -0.8 }}>{step === 'phone' ? title : 'Enter the OTP'}</T>
      </View>
      <View style={{ flex: 1, padding: 22 }}>
        {step === 'phone' ? (
          <Animated.View key="p" entering={FadeInRight.springify().damping(16)} exiting={FadeOutLeft.duration(160)} style={{ gap: 16 }}>
            <T v="body" c={C.muted}>{note}</T>
            <Field label="Mobile number" prefix="+91" value={phone} onChangeText={(t) => setPhone(t.replace(/\D/g, '').slice(0, 10))} placeholder="98765 43210" keyboardType="phone-pad" />
            <Button title="Send OTP" onPress={() => setStep('otp')} disabled={phone.length !== 10} iconRight={<ArrowRight size={18} color={C.ink} />} />
            <Tap onPress={() => setPhone(demoPhone)}><T v="small" c={C.greenDark} center>Demo: tap to fill a sample number</T></Tap>
          </Animated.View>
        ) : (
          <Animated.View key="o" entering={FadeInRight.springify().damping(16)} style={{ gap: 18 }}>
            <T v="body" c={C.muted}>Sent to +91 {phone.slice(0, 5)} {phone.slice(5)}</T>
            <OtpBoxes value={otp} onChange={setOtp} error={err} />
            <Tap onPress={autoFill}><T v="small" c={C.greenDark} style={{ fontFamily: F.bodySemi }}>Demo OTP: 123456 (tap to fill)</T></Tap>
            <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center', backgroundColor: C.greenSoft, padding: 12, borderRadius: R.md }}>
              <ShieldCheck size={18} color={C.greenDark} />
              <T v="small" c={C.greenDark} style={{ flex: 1 }}>Only numbers registered by Sisdial can sign in.</T>
            </View>
          </Animated.View>
        )}
      </View>
    </View>
  );
}
