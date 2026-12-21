import React from 'react';
import { View } from 'react-native';
import { Stack } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { C, PhoneFrame, ToastProvider, useSisdialFonts } from '@sisdial/ui';

export default function Root() {
  const fonts = useSisdialFonts();
  return (
    <SafeAreaProvider>
      <PhoneFrame
        app="Sisdial"
        tagline="The advertiser app. Find Sisdial vehicles on the map, book Shared, Solo, Static Banner or Classifieds, pay once, and get proof videos every evening."
        points={['Map-first booking across AP & Telangana', 'Multi-vehicle cart, one payment, GST invoice', 'Live vehicle tracking and daily proof videos', 'Wallet, referrals and backpack billboards']}
      >
        {fonts ? (
          <ToastProvider>
            <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.paper }, animation: 'slide_from_right' }} />
          </ToastProvider>
        ) : (
          <View style={{ flex: 1, backgroundColor: C.night }} />
        )}
      </PhoneFrame>
    </SafeAreaProvider>
  );
}
