import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SymbolView } from 'expo-symbols';
import { ThemedText } from '@/components/themed-text';
import { useTracking } from '@/context/TrackingContext';
import { BottomTabInset, Spacing, WebColor } from '@/constants/theme';

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return (R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(1);
}

function bearing(lat1: number, lon1: number, lat2: number, lon2: number) {
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const y = Math.sin(dLon) * Math.cos((lat2 * Math.PI) / 180);
  const x =
    Math.cos((lat1 * Math.PI) / 180) * Math.sin((lat2 * Math.PI) / 180) -
    Math.sin((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.cos(dLon);
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
}

function direction(deg: number) {
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  return dirs[Math.round(deg / 45) % 8];
}

export default function NavigationScreen() {
  const { soldier } = useTracking();
  const telemetry = soldier?.telemetry;
  const [latInput, setLatInput] = useState('');
  const [lonInput, setLonInput] = useState('');
  const [dest, setDest] = useState<{ lat: number; lon: number } | null>(null);

  function handleSearch() {
    const lat = parseFloat(latInput.trim());
    const lon = parseFloat(lonInput.trim());
    if (!isNaN(lat) && !isNaN(lon)) {
      setDest({ lat, lon });
    }
  }

  const dist = dest && telemetry?.lat != null
    ? haversineKm(telemetry.lat, telemetry.lon, dest.lat, dest.lon)
    : null;
  const bear = dest && telemetry?.lat != null
    ? bearing(telemetry.lat, telemetry.lon, dest.lat, dest.lon)
    : null;

  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <View style={styles.header}>
        <ThemedText type="heading" webColor={WebColor.white} style={styles.headerTitle}>NAVIGATION</ThemedText>
      </View>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.card}>
          <View style={styles.cardTitleRow}>
            <SymbolView name="scope" size={20} tintColor={WebColor.emerald500} />
            <ThemedText type="title" webColor={WebColor.white}>Route Calculation</ThemedText>
          </View>

          <View style={styles.fieldGroup}>
            <View>
              <ThemedText type="label" webColor={WebColor.slate400} trackingWidest style={styles.label}>Destination Latitude</ThemedText>
              <TextInput
                style={styles.input}
                placeholder="e.g. 17.426000"
                placeholderTextColor={WebColor.slate500}
                value={latInput}
                onChangeText={setLatInput}
                autoCapitalize="none"
              />
            </View>
            <View>
              <ThemedText type="label" webColor={WebColor.slate400} trackingWidest style={styles.label}>Destination Longitude</ThemedText>
              <TextInput
                style={styles.input}
                placeholder="e.g. 78.477200"
                placeholderTextColor={WebColor.slate500}
                value={lonInput}
                onChangeText={setLonInput}
                autoCapitalize="none"
              />
            </View>
            <Pressable onPress={handleSearch} style={({ pressed }) => [styles.goBtn, { opacity: pressed ? 0.8 : 1 }]}>
              <SymbolView name="scope" size={20} tintColor={WebColor.white} />
              <ThemedText type="smBold" webColor={WebColor.white} trackingWidest style={styles.goBtnText}>START NAVIGATION</ThemedText>
            </Pressable>
          </View>
        </View>

        {dest && (
          <View style={styles.card}>
            <View style={styles.statRow}>
              <SymbolView name="scope" size={16} tintColor={WebColor.emerald500} />
              <ThemedText type="sm" webColor={WebColor.slate500}>Distance</ThemedText>
              <ThemedText type="mono" webColor={WebColor.white}>{dist} km</ThemedText>
            </View>
            <View style={styles.divider} />
            <View style={styles.statRow}>
              <SymbolView name="scope" size={16} tintColor={WebColor.emerald500} />
              <ThemedText type="sm" webColor={WebColor.slate500}>Direction</ThemedText>
              <ThemedText type="mono" webColor={WebColor.white}>{direction(bear!)} ({bear!.toFixed(0)}°)</ThemedText>
            </View>
          </View>
        )}

        <View style={styles.card}>
          <ThemedText type="label" webColor={WebColor.slate400} trackingWidest style={styles.offlineTitle}>Offline Cached Routes (2)</ThemedText>
          <View style={styles.cacheItem}>
            <View>
              <ThemedText type="smBold" webColor={WebColor.white}>Base Camp Alpha</ThemedText>
              <ThemedText type="sm" webColor={WebColor.slate500}>Saved: 2 days ago</ThemedText>
            </View>
            <SymbolView name="icloud.and.arrow.down" size={16} tintColor={WebColor.emerald500} />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: WebColor.slate950, paddingBottom: BottomTabInset },
  header: { height: 64, borderBottomWidth: 1, borderBottomColor: WebColor.slate800, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: Spacing.four, backgroundColor: 'rgba(15,23,42,0.5)' },
  headerTitle: { fontSize: 20, letterSpacing: 2 },
  scroll: { padding: Spacing.four, gap: Spacing.four },
  card: { backgroundColor: WebColor.slate900, borderWidth: 1, borderColor: WebColor.slate800, borderRadius: 12, padding: Spacing.four, gap: Spacing.three },
  cardTitleRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two, marginBottom: Spacing.one },
  fieldGroup: { gap: Spacing.three },
  label: { marginBottom: Spacing.two },
  input: { backgroundColor: WebColor.slate950, borderWidth: 1, borderColor: WebColor.slate700, borderRadius: 4, padding: 12, color: WebColor.white, fontSize: 14, fontFamily: 'monospace' },
  goBtn: { backgroundColor: WebColor.emerald600, paddingVertical: 16, borderRadius: 8, marginTop: Spacing.three, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.two },
  goBtnText: { fontSize: 15 },
  divider: { height: 1, backgroundColor: 'rgba(255,255,255,0.08)', marginVertical: Spacing.one },
  statRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  offlineTitle: { marginBottom: Spacing.three },
  cacheItem: { backgroundColor: WebColor.slate950, borderWidth: 1, borderColor: WebColor.slate800, borderRadius: 8, padding: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
});
