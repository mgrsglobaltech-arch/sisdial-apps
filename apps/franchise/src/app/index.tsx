import React from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { C, DotGrid, SplitMark, useStatusBarDark } from '@sisdial/ui';

export default function Splash() {
  const setDark = useStatusBarDark();
  React.useEffect(() => setDark(true), []);
  return (
    <View style={{ flex: 1, backgroundColor: C.night, alignItems: 'center', justifyContent: 'center' }}>
      <DotGrid opacity={0.08} />
      <SplitMark size={104} sub="FRANCHISE PARTNER" onDone={() => router.replace('/login')} />
    </View>
  );
}
