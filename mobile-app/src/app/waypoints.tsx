import { useEffect, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SymbolView } from 'expo-symbols';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { fetchWaypoints } from '@/services/api';
import { BottomTabInset, Spacing, WebColor } from '@/constants/theme';

interface Waypoint {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  altitude: number | null;
}

export default function WaypointsScreen() {
  const [waypoints, setWaypoints] = useState<Waypoint[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchWaypoints()
      .then(setWaypoints)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ThemedView style={styles.header}>
        <SymbolView name="flag.fill" size={20} tintColor={WebColor.emerald500} />
        <ThemedText type="heading" webColor={WebColor.white} trackingWidest>WAYPOINTS</ThemedText>
      </ThemedView>

      {loading && (
        <View style={styles.center}>
          <SymbolView name="arrow.triangle.2.circlepath" size={24} tintColor={WebColor.slate400} />
          <ThemedText type="sm" webColor={WebColor.slate500}>Loading...</ThemedText>
        </View>
      )}

      <FlatList
        data={waypoints}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          !loading ? (
            <View style={styles.empty}>
              <SymbolView name="flag" size={32} tintColor={WebColor.slate400} />
              <ThemedText type="sm" webColor={WebColor.slate500}>No waypoints yet</ThemedText>
            </View>
          ) : null
        }
        renderItem={({ item }) => (
          <View style={styles.item}>
            <View style={styles.iconWrap}>
              <SymbolView name="flag.fill" size={18} tintColor={WebColor.yellow400} />
            </View>
            <View style={styles.itemContent}>
              <ThemedText type="smBold" webColor={WebColor.white}>{item.name}</ThemedText>
              <ThemedText type="mono" webColor={WebColor.slate500}>
                {item.latitude.toFixed(6)}, {item.longitude.toFixed(6)}
              </ThemedText>
              {item.altitude != null && (
                <ThemedText type="sm" webColor={WebColor.slate500}>
                  Alt: {item.altitude}m
                </ThemedText>
              )}
            </View>
            <SymbolView name="chevron.right" size={12} tintColor={WebColor.slate400} />
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: WebColor.slate950 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  list: { padding: Spacing.three, gap: Spacing.two, paddingBottom: BottomTabInset + Spacing.three },
  center: { alignItems: 'center', paddingVertical: Spacing.six, gap: Spacing.two },
  empty: { alignItems: 'center', paddingVertical: Spacing.six, gap: Spacing.two, backgroundColor: WebColor.slate900, borderWidth: 1, borderColor: WebColor.slate800, borderRadius: 12, marginHorizontal: Spacing.three },
  item: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three, padding: 16, borderRadius: 12, backgroundColor: WebColor.slate900, borderWidth: 1, borderColor: WebColor.slate800 },
  iconWrap: { width: 32, height: 32, borderRadius: 8, backgroundColor: 'rgba(245,158,11,0.15)', alignItems: 'center', justifyContent: 'center' },
  itemContent: { flex: 1, gap: 2 },
});
