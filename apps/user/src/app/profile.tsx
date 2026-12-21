import React, { useState } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { Button, Field, Header, Screen, useToast } from '@sisdial/ui';
import { useApp } from '../store';

export default function Profile() {
  const toast = useToast();
  const { profile, set } = useApp();
  const [p, setP] = useState(profile);
  return (
    <Screen header={<Header title="Business details" />} footer={<Button title="Save" onPress={() => { set({ profile: p }); toast('Saved'); router.back(); }} />}>
      <View style={{ gap: 14 }}>
        <Field label="Your name" value={p.name} onChangeText={(name) => setP({ ...p, name })} />
        <Field label="Business name" value={p.business} onChangeText={(business) => setP({ ...p, business })} />
        <Field label="GSTIN" value={p.gstin} onChangeText={(gstin) => setP({ ...p, gstin: gstin.toUpperCase() })} placeholder="For GST invoices" maxLength={15} />
        <Field label="City" value={p.city} onChangeText={(city) => setP({ ...p, city })} />
        <Field label="Billing address" value="" onChangeText={() => {}} placeholder="Shop no., street, area" multiline />
      </View>
    </Screen>
  );
}
