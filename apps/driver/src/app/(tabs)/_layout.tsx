import React from 'react';
import { Tabs } from 'expo-router';
import { Clapperboard, Download, Power, User } from 'lucide-react-native';
import { FloatingTabBar } from '@sisdial/ui';
import { TODAY_ADS } from '@sisdial/core';
import { useD } from '../../store';

export default function TabsLayout() {
  const done = useD((s) => s.done);
  const left = TODAY_ADS.filter((a) => (done[a.id] ?? 0) < a.proofsNeeded).length;
  return (
    <Tabs
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: 'transparent' } }}
      tabBar={(p) => (
        <FloatingTabBar
          state={p.state}
          onTab={(k) => p.navigateToTab(k)}
          items={{ duty: { label: 'Duty', icon: Power }, ads: { label: 'Tonight', icon: Clapperboard, badge: left || undefined }, files: { label: 'Files', icon: Download }, profile: { label: 'Profile', icon: User } }}
        />
      )}
    >
      <Tabs.Screen name="duty" />
      <Tabs.Screen name="ads" />
      <Tabs.Screen name="files" />
      <Tabs.Screen name="profile" />
    </Tabs>
  );
}
