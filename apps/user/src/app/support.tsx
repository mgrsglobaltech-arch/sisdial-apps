import React, { useState } from 'react';
import { View } from 'react-native';
import Animated, { FadeIn, FadeInDown, LinearTransition } from 'react-native-reanimated';
import { ChevronDown, MessageCircle, Phone } from 'lucide-react-native';
import { C, Header, R, Screen, T, Tap, shadow, useToast } from '@sisdial/ui';

const FAQ = [
  ['What is a Shared ad?', 'Up to 10 businesses share one vehicle each evening. Your 30-second ad plays 60 times a night on the holographic LED display.'],
  ['Can I book just one day?', 'Yes. Solo evenings can be booked for a single day — great for birthdays, anniversaries and launches.'],
  ['How do I know my ad ran?', 'The driver records a GPS and time-stamped video in the app every evening. You get it here and on WhatsApp.'],
  ['What if the vehicle breaks down?', 'That day is not counted. Pick a new date within 30 days or take the day’s value as wallet credit.'],
  ['Do you give refunds?', 'Cancellations are credited to your Sisdial wallet, valid for 3 months on any city or ad type.'],
];

export default function Support() {
  const toast = useToast();
  const [open, setOpen] = useState<number | null>(0);
  return (
    <Screen header={<Header title="Help & support" />}>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Tap onPress={() => toast('Opening WhatsApp…')} style={{ flex: 1, backgroundColor: '#1F8F4E', borderRadius: R.lg, padding: 16, gap: 8 }}>
          <MessageCircle size={22} color={C.white} />
          <T v="title" c={C.white}>WhatsApp us</T>
          <T v="caption" c="#CFEBDB">Replies in minutes</T>
        </Tap>
        <Tap onPress={() => toast('Calling Sisdial support…')} style={{ flex: 1, backgroundColor: C.ink, borderRadius: R.lg, padding: 16, gap: 8 }}>
          <Phone size={22} color={C.green} />
          <T v="title" c={C.white}>Call us</T>
          <T v="caption" c={C.mutedDark}>9 am – 9 pm</T>
        </Tap>
      </View>
      <T v="h3" style={{ marginTop: 22, marginBottom: 10 }}>FAQs</T>
      <View style={[{ backgroundColor: C.card, borderRadius: R.lg, borderWidth: 1, borderColor: C.line }, shadow(1)]}>
        {FAQ.map(([q, a], i) => (
          <Animated.View key={q} layout={LinearTransition.springify()} entering={FadeInDown.delay(i * 60)} style={{ borderTopWidth: i ? 1 : 0, borderColor: C.line }}>
            <Tap onPress={() => setOpen(open === i ? null : i)} scaleTo={0.99} style={{ flexDirection: 'row', alignItems: 'center', padding: 14, gap: 10 }}>
              <T v="title" style={{ flex: 1 }}>{q}</T>
              <View style={{ transform: [{ rotate: open === i ? '180deg' : '0deg' }] }}><ChevronDown size={18} color={C.muted} /></View>
            </Tap>
            {open === i ? <Animated.View entering={FadeIn.duration(250)} style={{ paddingHorizontal: 14, paddingBottom: 14 }}><T v="body" c={C.muted}>{a}</T></Animated.View> : null}
          </Animated.View>
        ))}
      </View>
      <T v="caption" c={C.muted} center style={{ marginTop: 18 }}>Terms, Privacy Policy and Refund Policy are on sisdial.com</T>
    </Screen>
  );
}
