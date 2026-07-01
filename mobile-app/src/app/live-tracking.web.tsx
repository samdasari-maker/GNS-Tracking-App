import { useRef, useEffect, useState, createElement } from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useTracking } from '@/context/TrackingContext';
import { BottomTabInset, Spacing } from '@/constants/theme';

const TILE_SERVER = 'http://localhost:3000'

export default function LiveTrackingScreen() {
  const { soldier } = useTracking();
  const telemetry = soldier?.telemetry;
  const hasLocation = telemetry?.lat != null && telemetry?.lon != null;

  const lat = hasLocation ? telemetry!.lat : 17.4225;
  const lon = hasLocation ? telemetry!.lon : 78.4535;

  const src = `${TILE_SERVER}/leaflet-map.html?lat=${lat}&lon=${lon}&zoom=15`;

  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <ThemedView style={styles.infoBar}>
        <ThemedText type="small" style={styles.infoText}>
          Lat: {telemetry?.lat?.toFixed(6) ?? '--'}  Lon: {telemetry?.lon?.toFixed(6) ?? '--'}
        </ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          {soldier?.lastSeen ? new Date(soldier.lastSeen).toLocaleTimeString() : ''}
        </ThemedText>
      </ThemedView>

      {createElement('iframe', {
        src,
        style: { flex: 1, border: 'none', width: '100%' },
        title: 'Live Tracking',
        loading: 'lazy',
      })}

      <ThemedView type="backgroundElement" style={styles.infoBarBottom}>
        <ThemedText type="smallBold">LIVE TRACKING ACTIVE</ThemedText>
      </ThemedView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  infoBar: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.two,
    paddingHorizontal: Spacing.three, paddingVertical: Spacing.two,
  },
  infoText: { flex: 1, fontSize: 12 },
  infoBarBottom: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    padding: Spacing.three,
  },
});
