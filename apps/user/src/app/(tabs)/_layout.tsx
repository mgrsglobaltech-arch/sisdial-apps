import React from 'react';
import { Tabs } from 'expo-router';
import { CalendarCheck2, Map, User, Wallet } from 'lucide-react-native';
import { FloatingTabBar } from '@sisdial/ui';
import { useApp } from '../../store';

export default function TabsLayout() {
  const live = useApp((s) => s.bookings.filter((b) => b.status !== 'completed' && b.status !== 'cancelled').length);
  return (
    <Tabs
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: 'transparent' } }}
      tabBar={(p) => (
        <FloatingTabBar
          state={p.state}
          onTab={(k) => p.navigateToTab(k)}
          items={{ home: { label: 'Explore', icon: Map }, bookings: { label: 'Bookings', icon: CalendarCheck2, badge: live }, wallet: { label: 'Wallet', icon: Wallet }, account: { label: 'Account', icon: User } }}
        />
      )}
    >
      <Tabs.Screen name="home" />
      <Tabs.Screen name="bookings" />
      <Tabs.Screen name="wallet" />
      <Tabs.Screen name="account" />
    </Tabs>
  );
}
