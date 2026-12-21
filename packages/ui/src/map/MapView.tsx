import React from 'react';
import { View } from 'react-native';
import type { MapViewProps } from './types';
import { T } from '../primitives';

/** Native placeholder: Phase 1 uses react-native-maps (Google Maps). The demo runs on the web build. */
export default function MapView(_: MapViewProps) {
  return (
    <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: '#0E1014', alignItems: 'center', justifyContent: 'center' }}>
      <T c="#9AA0A8">Map</T>
    </View>
  );
}
