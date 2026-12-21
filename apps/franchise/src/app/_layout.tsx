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
        app="Sisdial Franchise"
        tagline="The partner app for vehicle owners. Open or close dates like a restaurant menu, publish ready packages, set prices, manage drivers and track weekly payouts."
        points={['Availability calendar per vehicle, realtime', 'Ready packages customers add in one tap', 'Prices & offers above the city floor (FOFO)', 'Drivers, ad files, breakdowns, earnings']}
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
