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
        app="Sisdial Driver"
        tagline="The app for drivers. Go on duty to share live location, see tonight’s ads, download files for the LED screen and record GPS-stamped proof videos."
        points={['Swipe to go on duty · live location', 'Tonight’s ads and proof checklist', 'In-app camera only · auto date, time, GPS, vehicle ID', 'Geofence warning and breakdown report']}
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
