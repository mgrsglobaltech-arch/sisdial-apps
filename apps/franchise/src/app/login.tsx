import React from 'react';
import { router } from 'expo-router';
import { LEDVehicle, PhoneLogin } from '@sisdial/ui';

export default function Login() {
  return (
    <PhoneLogin
      role="Franchise"
      title={'Run your fleet\nlike a pro'}
      note="Sign in with the mobile number Sisdial registered for your franchise."
      demoPhone="9849011122"
      art={<LEDVehicle width={260} mode="cycle" banner="SRI SAI ADS" />}
      onDone={() => router.replace('/(tabs)/dashboard')}
    />
  );
}
