import React from 'react';
import { Tabs } from 'expo-router';
import { CalendarRange, LayoutDashboard, Menu, Truck, Wallet } from 'lucide-react-native';
import { FloatingTabBar } from '@sisdial/ui';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: 'transparent' } }}
      tabBar={(p) => (
        <FloatingTabBar
          state={p.state}
          onTab={(k) => p.navigateToTab(k)}
          items={{ dashboard: { label: 'Home', icon: LayoutDashboard }, vehicles: { label: 'Vehicles', icon: Truck }, bookings: { label: 'Bookings', icon: CalendarRange, badge: 2 }, earnings: { label: 'Earnings', icon: Wallet }, more: { label: 'More', icon: Menu } }}
        />
      )}
    >
      <Tabs.Screen name="dashboard" />
      <Tabs.Screen name="vehicles" />
      <Tabs.Screen name="bookings" />
      <Tabs.Screen name="earnings" />
      <Tabs.Screen name="more" />
    </Tabs>
  );
}
