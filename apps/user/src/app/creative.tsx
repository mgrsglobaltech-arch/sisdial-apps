import React, { useState } from 'react';
import { Linking, Platform, View } from 'react-native';
import { router } from 'expo-router';
import Animated, { FadeInDown, FadeIn, ZoomIn, LinearTransition } from 'react-native-reanimated';
import { Check, Clock, Download, FileVideo, Palette, UploadCloud, ImagePlus } from 'lucide-react-native';
import { SETTINGS, cartTotals, designFee, inr, vehicleById, PRODUCTS } from '@sisdial/core';
import { Button, C, F, Field, Header, R, Ring, Screen, T, Tap, shadow, useToast } from '@sisdial/ui';
import { useApp } from '../store';

function downloadSample() {
  const { sampleUrl, sampleName } = SETTINGS.creative;
  if (Platform.OS === 'web' && typeof document !== 'undefined') {
    const a = document.createElement('a');
    a.href = sampleUrl;
    a.download = sampleName;
    document.body.appendChild(a);
    a.click();
    a.remove();
  } else {
    Linking.openURL(`https://sisdial-user-demo.vercel.app${sampleUrl}`);
  }
}

/** Display specs with a scaled frame preview and the sample template download. */
function CreativeSpecs() {
  const toast = useToast();
  const s = SETTINGS.creative;
  const box = 74;
  return (
    <Animated.View entering={FadeInDown} style={[{ backgroundColor: C.ink, borderRadius: R.lg, padding: 14, gap: 12 }, shadow(2)]}>
      <View style={{ flexDirection: 'row', gap: 14, alignItems: 'center' }}>
        <View style={{ width: box, height: box * (s.height / s.width), borderRadius: 8, borderWidth: 1.5, borderColor: C.green, backgroundColor: '#000', alignItems: 'center', justifyContent: 'center' }}>
          <View style={{ position: 'absolute', top: '10%', left: '10%', right: '10%', bottom: '10%', borderWidth: 1, borderColor: '#3A4A22', borderRadius: 4 }} />
          <T style={{ fontFamily: F.display, fontSize: 9.5, color: C.green }}>{s.width}×{s.height}</T>
        </View>
        <View style={{ flex: 1, gap: 3 }}>
          <T v="title" c={C.white}>Holographic LED display specs</T>
          <T v="caption" c="#D5D8DC">{s.width} × {s.height} px · {s.seconds} seconds · {s.format} · up to {s.maxMB} MB</T>
          <T v="caption" c={C.mutedDark}>Black background works best. Keep text inside the inner box.</T>
          {!s.confirmed ? <T v="caption" c={C.amber}>Size is a sample until Sisdial confirms the screen specs</T> : null}
        </View>
      </View>
      <Tap onPress={() => { downloadSample(); toast('Sample template video downloading'); }} style={{ height: 46, borderRadius: 23, backgroundColor: C.green, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
        <Download size={17} color={C.ink} />
        <T v="title" style={{ fontFamily: F.heading }}>Download sample video</T>
      </Tap>
      <T v="caption" c={C.mutedDark} center>The sample shows the size, safe area and how to design your ad.</T>
    </Animated.View>
  );
}

function Upload({ onDone }: { onDone: () => void }) {
  const [p, setP] = useState(0);
  const [done, setDone] = useState(false);
  React.useEffect(() => {
    const t = setInterval(() => setP((x) => { if (x >= 1) { clearInterval(t); setDone(true); onDone(); return 1; } return Math.min(1, x + 0.08); }), 90);
    return () => clearInterval(t);
  }, []);
  return (
    <Animated.View entering={FadeIn} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: R.md, backgroundColor: C.paper, marginTop: 10 }}>
      <Ring progress={p} size={44} stroke={4}>
        {done ? <Animated.View entering={ZoomIn.springify()}><Check size={18} color={C.greenDark} strokeWidth={3} /></Animated.View> : <T v="caption">{Math.round(p * 100)}%</T>}
      </Ring>
      <View style={{ flex: 1 }}>
        <T v="title" style={{ fontSize: 14 }}>my-ad-30s.mp4</T>
        <T v="caption" c={C.muted}>{done ? 'Uploaded · Sisdial team will review within 2 hours' : 'Uploading… 18.4 MB'}</T>
      </View>
      <FileVideo size={20} color={C.muted} />
    </Animated.View>
  );
}

export default function Creative() {
  const { cart, setCreative, coupon, useWallet, wallet } = useApp();
  const [uploaded, setUploaded] = useState<Record<string, boolean>>({});
  const [notes, setNotes] = useState('');
  const t = cartTotals(cart, { coupon, useWallet, walletAvailable: wallet });

  return (
    <Screen
      header={<Header title="Ad creative" sub="Upload your ad or ask us to design it" />}
      footer={
        <View style={{ gap: 8 }}>
          <Button title={`Pay ${inr(t.total)}`} shine onPress={() => router.push('/checkout')} />
          <T v="caption" c={C.muted} center>You can also add the creative after payment.</T>
        </View>
      }
    >
      <CreativeSpecs />

      {cart.map((c, i) => {
        const v = vehicleById(c.vehicleId);
        const sel = c.creative;
        return (
          <Animated.View key={c.id} entering={FadeInDown.delay(i * 90).springify()} layout={LinearTransition.springify()} style={[{ marginTop: 14, backgroundColor: C.card, borderRadius: R.lg, padding: 14, borderWidth: 1, borderColor: C.line }, shadow(1)]}>
            <T v="title">{v.name} · {PRODUCTS[c.product].name}</T>
            <T v="caption" c={C.muted}>{c.product === 'static' ? 'Daytime banner (print file)' : 'Evening LED ad'}</T>
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
              {([['upload', 'Upload ad', UploadCloud], ['design', 'Request design', Palette], [null, 'Later', Clock]] as const).map(([k, l, I]) => {
                const on = sel === k;
                return (
                  <Tap key={l} onPress={() => setCreative(c.id, k)} style={{ flex: 1, alignItems: 'center', gap: 6, paddingVertical: 12, borderRadius: R.md, borderWidth: 1.5, borderColor: on ? C.ink : C.line, backgroundColor: on ? C.ink : C.card }}>
                    <I size={19} color={on ? C.green : C.ink} />
                    <T v="caption" c={on ? C.white : C.ink} style={{ fontFamily: F.bodySemi }}>{l}</T>
                  </Tap>
                );
              })}
            </View>
            {sel === 'upload' ? <Upload key={`u${c.id}`} onDone={() => setUploaded((u) => ({ ...u, [c.id]: true }))} /> : null}
            {sel === 'design' ? (
              <Animated.View entering={FadeInDown} style={{ marginTop: 12, gap: 10 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: C.amberSoft, padding: 10, borderRadius: R.md }}>
                  <T v="small" c="#8A5B00">Design by Sisdial team</T>
                  <T v="title" c="#8A5B00">{inr(designFee(c.vehicleId))} + GST</T>
                </View>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  {['logo.png', 'shop-photo.jpg'].map((f, k) => (
                    <Animated.View key={f} entering={ZoomIn.delay(k * 100)} style={{ width: 74, height: 74, borderRadius: 12, backgroundColor: k ? '#DCE8C8' : '#E8E6F8', alignItems: 'center', justifyContent: 'center' }}>
                      <T v="caption" c={C.muted} style={{ fontSize: 9.5 }}>{f}</T>
                    </Animated.View>
                  ))}
                  <Tap style={{ width: 74, height: 74, borderRadius: 12, borderWidth: 1.5, borderStyle: 'dashed', borderColor: '#CFCBBE', alignItems: 'center', justifyContent: 'center' }}>
                    <ImagePlus size={20} color={C.muted} />
                  </Tap>
                </View>
                <Field value={notes} onChangeText={setNotes} placeholder="Tell us what to show: offer, phone number, colours…" multiline />
              </Animated.View>
            ) : null}
          </Animated.View>
        );
      })}
    </Screen>
  );
}
