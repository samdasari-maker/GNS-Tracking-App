import { useState, createElement } from 'react';
import { StyleSheet, Platform, TextInput, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useTracking } from '@/context/TrackingContext';
import { useTheme } from '@/hooks/use-theme';
import { BottomTabInset, Spacing } from '@/constants/theme';

const BACKEND_URL = 'http://localhost:3000'

export default function MapScreen() {
  const { soldier } = useTracking();
  const theme = useTheme();
  const telemetry = soldier?.telemetry;
  const hasLocation = telemetry?.lat != null && telemetry?.lon != null;

  const [destLat, setDestLat] = useState('');
  const [destLon, setDestLon] = useState('');
  const [destination, setDestination] = useState<{ lat: number; lon: number } | null>(null);

  const lat = hasLocation ? telemetry!.lat : 17.4225;
  const lon = hasLocation ? telemetry!.lon : 78.4535;

  function handleSetDest() {
    const lat = parseFloat(destLat);
    const lon = parseFloat(destLon);
    if (!isNaN(lat) && !isNaN(lon)) {
      setDestination({ lat, lon });
    }
  }

  const src = destination
    ? `${BACKEND_URL}/leaflet-map.html?lat=${lat}&lon=${lon}&destLat=${destination.lat}&destLon=${destination.lon}&zoom=14`
    : `${BACKEND_URL}/leaflet-map.html?lat=${lat}&lon=${lon}&zoom=15`

  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <ThemedView type="backgroundElement" style={styles.destBar}>
        <TextInput
          style={[styles.input, { color: theme.text, borderColor: theme.textSecondary }]}
          placeholder="Dest Lat"
          placeholderTextColor={theme.textSecondary}
          value={destLat}
          onChangeText={setDestLat}
          keyboardType="decimal-pad"
        />
        <TextInput
          style={[styles.input, { color: theme.text, borderColor: theme.textSecondary }]}
          placeholder="Dest Lon"
          placeholderTextColor={theme.textSecondary}
          value={destLon}
          onChangeText={setDestLon}
          keyboardType="decimal-pad"
        />
        <Pressable onPress={handleSetDest} style={styles.goBtn}>
          <ThemedText style={{ color: '#fff', fontWeight: '700', fontSize: 12 }}>GO</ThemedText>
        </Pressable>
      </ThemedView>

      {createElement('iframe', {
        src,
        style: { flex: 1, border: 'none', width: '100%' },
        title: 'Map',
        loading: 'lazy',
      })}

      <ThemedView type="backgroundElement" style={styles.coords}>
        <ThemedText type="small" style={styles.coordText}>
          Current: {telemetry?.lat?.toFixed(6) ?? '--'} / {telemetry?.lon?.toFixed(6) ?? '--'}
        </ThemedText>
        {destination && (
          <ThemedText type="small" style={styles.coordText}>
            Dest: {destination.lat.toFixed(6)} / {destination.lon.toFixed(6)}
          </ThemedText>
        )}
      </ThemedView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  destBar: {
    flexDirection: 'row', padding: Spacing.two, gap: Spacing.one, alignItems: 'center',
  },
  input: { flex: 1, borderWidth: 1, borderRadius: Spacing.one, padding: Spacing.one, fontSize: 13 },
  goBtn: { backgroundColor: '#10b981', paddingHorizontal: Spacing.three, paddingVertical: Spacing.two, borderRadius: Spacing.one },
  coords: { padding: Spacing.three, gap: Spacing.one },
  coordText: { fontSize: 11 },
});
