import React from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { C, DotGrid, SplitMark, LEDVehicle, useStatusBarDark } from '@sisdial/ui';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { useApp } from '../store';

export default function Splash() {
  const onboarded = useApp((s) => s.onboarded);
  const setDark = useStatusBarDark();
  React.useEffect(() => setDark(true), []);
  return (
    <View style={{ flex: 1, backgroundColor: C.night, alignItems: 'center', justifyContent: 'center' }}>
      <DotGrid opacity={0.08} />
      <SplitMark size={104} sub="ADVERTISE ON THE MOVE" onDone={() => router.replace(onboarded ? '/(tabs)/home' : '/onboarding')} />
      <Animated.View entering={FadeInUp.delay(900).duration(700)} style={{ position: 'absolute', bottom: 60, opacity: 0.9 }}>
        <LEDVehicle width={220} mode="night" />
      </Animated.View>
    </View>
  );
}
