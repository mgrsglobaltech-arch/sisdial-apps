import React from 'react';
import { router } from 'expo-router';
import { LEDVehicle, PhoneLogin } from '@sisdial/ui';

export default function Login() {
  return (
    <PhoneLogin
      role="Driver"
      title={'Ready for\ntonight’s run?'}
      note="Sign in with the number your franchise owner added. You will get an invite on WhatsApp."
      demoPhone="9848012214"
      art={<LEDVehicle width={260} mode="night" />}
      onDone={() => router.replace('/(tabs)/duty')}
    />
  );
}
