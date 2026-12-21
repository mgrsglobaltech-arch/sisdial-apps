import React, { useEffect, useRef, useState } from 'react';
import { TextInput, View } from 'react-native';
import { router } from 'expo-router';
import Animated, { FadeInDown, FadeInRight, FadeOutLeft, useAnimatedStyle, useSharedValue, withSequence, withSpring, withTiming, ZoomIn } from 'react-native-reanimated';
import { ArrowRight, ShieldCheck } from 'lucide-react-native';
import { CITIES } from '@sisdial/core';
import { Button, C, DotGrid, F, Field, LEDVehicle, Mark, R, T, Tap, useInsets, useStatusBarDark, Wordmark, shadow } from '@sisdial/ui';
import { useApp } from '../store';

function OtpBoxes({ value, onChange, error }: { value: string; onChange: (v: string) => void; error: boolean }) {
  const ref = useRef<React.ComponentRef<typeof TextInput>>(null);
  const shake = useSharedValue(0);
  useEffect(() => { if (error) shake.value = withSequence(withTiming(-10, { duration: 50 }), withTiming(10, { duration: 50 }), withTiming(-6, { duration: 50 }), withTiming(0, { duration: 50 })); }, [error]);
  const a = useAnimatedStyle(() => ({ transform: [{ translateX: shake.value }] }));
  return (
    <Tap onPress={() => ref.current?.focus()} haptic={false} scaleTo={1}>
      <Animated.View style={[{ flexDirection: 'row', gap: 9, justifyContent: 'space-between' }, a]}>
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

export default function Login() {
  const ins = useInsets();
  const setDark = useStatusBarDark();
  useEffect(() => setDark(true), []);
  const [step, setStep] = useState<'phone' | 'otp' | 'profile'>('phone');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [err, setErr] = useState(false);
  const [secs, setSecs] = useState(30);
  const profile = useApp((s) => s.profile);
  const set = useApp((s) => s.set);
  const [name, setName] = useState(profile.name);
  const [biz, setBiz] = useState(profile.business);
  const [gst, setGst] = useState('');
  const [city, setCity] = useState(profile.city);

  useEffect(() => {
    if (step !== 'otp') return;
    setSecs(30);
    const t = setInterval(() => setSecs((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [step]);

  useEffect(() => {
    if (otp.length === 6) {
      if (otp === '123456') setTimeout(() => setStep('profile'), 350);
      else { setErr(true); setTimeout(() => { setErr(false); setOtp(''); }, 700); }
    }
  }, [otp]);

  const autoFill = () => {
    '123456'.split('').forEach((_, i) => setTimeout(() => setOtp('123456'.slice(0, i + 1)), i * 120));
  };

  const finish = () => {
    set({ onboarded: true, profile: { name, business: biz, gstin: gst, city, phone } });
    router.replace('/(tabs)/home');
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.paper }}>
      <View style={{ backgroundColor: C.night, paddingTop: ins.top + 14, paddingHorizontal: 22, paddingBottom: 34, borderBottomLeftRadius: 34, borderBottomRightRadius: 34, overflow: 'hidden' }}>
        <DotGrid opacity={0.09} />
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Mark size={22} />
          <Wordmark size={17} dark />
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: 18 }}>
          <View style={{ flex: 1 }}>
            <T v="label" c={C.green}>{step === 'phone' ? 'Step 1 of 3' : step === 'otp' ? 'Step 2 of 3' : 'Step 3 of 3'}</T>
            <T style={{ fontFamily: F.display, fontSize: 28, lineHeight: 32, color: C.white, letterSpacing: -0.8, marginTop: 6 }}>
              {step === 'phone' ? 'Welcome to\nSisdial' : step === 'otp' ? 'Verify your\nnumber' : 'About your\nbusiness'}
            </T>
          </View>
          <LEDVehicle width={140} mode="night" driving={false} />
        </View>
      </View>

      <View style={{ flex: 1, padding: 22 }}>
        {step === 'phone' && (
          <Animated.View key="p" entering={FadeInRight.springify().damping(16)} exiting={FadeOutLeft.duration(160)} style={{ gap: 16 }}>
            <T v="body" c={C.muted}>Enter your mobile number. We will send a 6-digit OTP.</T>
            <Field label="Mobile number" prefix="+91" value={phone} onChangeText={(t) => setPhone(t.replace(/\D/g, '').slice(0, 10))} placeholder="98765 43210" keyboardType="phone-pad" />
            <Button title="Send OTP" onPress={() => setStep('otp')} disabled={phone.length !== 10} iconRight={<ArrowRight size={18} color={C.ink} />} />
            <Tap onPress={() => setPhone('9848012345')}><T v="small" c={C.greenDark} center>Demo: tap to fill a sample number</T></Tap>
          </Animated.View>
        )}
        {step === 'otp' && (
          <Animated.View key="o" entering={FadeInRight.springify().damping(16)} exiting={FadeOutLeft.duration(160)} style={{ gap: 18 }}>
            <T v="body" c={C.muted}>Sent to +91 {phone.slice(0, 5)} {phone.slice(5)} · <T v="bodyMed" c={C.greenDark} onPress={() => setStep('phone')}>Change</T></T>
            <OtpBoxes value={otp} onChange={setOtp} error={err} />
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <T v="small" c={C.muted}>{secs > 0 ? `Resend OTP in 0:${String(secs).padStart(2, '0')}` : 'Didn’t get it?'}</T>
              <Tap onPress={autoFill}><T v="small" c={C.greenDark} style={{ fontFamily: F.bodySemi }}>Demo OTP: 123456</T></Tap>
            </View>
            <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center', backgroundColor: C.greenSoft, padding: 12, borderRadius: R.md }}>
              <ShieldCheck size={18} color={C.greenDark} />
              <T v="small" c={C.greenDark} style={{ flex: 1 }}>Your number is only used for login and booking updates on WhatsApp.</T>
            </View>
          </Animated.View>
        )}
        {step === 'profile' && (
          <Animated.ScrollView key="pr" entering={FadeInRight.springify().damping(16)} showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: 14, paddingBottom: 30 }}>
            <Field label="Your name" value={name} onChangeText={setName} placeholder="Full name" />
            <Field label="Business name" value={biz} onChangeText={setBiz} placeholder="Shop / company" />
            <Field label="GSTIN (optional)" value={gst} onChangeText={(t) => setGst(t.toUpperCase())} placeholder="For GST invoice" maxLength={15} />
            <T v="caption" c={C.muted}>Your city</T>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {[...CITIES.map((c) => c.name), 'Vijayawada', 'Other'].map((c, i) => (
                <Animated.View key={c} entering={FadeInDown.delay(i * 50)}>
                  <Tap onPress={() => setCity(c)} style={{ paddingHorizontal: 14, paddingVertical: 9, borderRadius: R.pill, backgroundColor: city === c ? C.ink : C.card, borderWidth: 1, borderColor: city === c ? C.ink : C.line }}>
                    <T v="title" c={city === c ? C.white : C.ink} style={{ fontSize: 13.5 }}>{c}</T>
                  </Tap>
                </Animated.View>
              ))}
            </View>
            <Button title="Start booking" onPress={finish} disabled={!name || !biz} shine style={{ marginTop: 8 }} />
            <T v="caption" c={C.muted} center>By continuing you agree to the Terms, Privacy Policy and Refund Policy.</T>
          </Animated.ScrollView>
        )}
      </View>
    </View>
  );
}
