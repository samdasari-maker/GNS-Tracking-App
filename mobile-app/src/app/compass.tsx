import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SymbolView } from 'expo-symbols';
import { ThemedText } from '@/components/themed-text';
import { useTracking } from '@/context/TrackingContext';
import { BottomTabInset, Spacing, WebColor } from '@/constants/theme';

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

export default function CompassScreen() {
  const { soldier } = useTracking();
  const telemetry = soldier?.telemetry;

  const head = telemetry?.lat != null ? bearing(telemetry.lat, telemetry.lon, telemetry.lat + 0.01, telemetry.lon + 0.01) : 0;
  const dir = telemetry?.lat != null ? direction(head) : '--';

  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <View style={styles.content}>
        <View style={styles.compassSection}>
          <View style={styles.magnetometerTitle}>
            <SymbolView name="scope" size={16} tintColor={WebColor.slate400} />
            <ThemedText type="label" webColor={WebColor.slate400} trackingWidest>Magnetometer</ThemedText>
          </View>

          <View style={styles.compassCircle}>
            <ThemedText type="smBold" webColor={WebColor.emerald500} style={styles.north}>N</ThemedText>
            <ThemedText type="smBold" webColor={WebColor.slate500} style={styles.south}>S</ThemedText>
            <ThemedText type="smBold" webColor={WebColor.slate500} style={styles.west}>W</ThemedText>
            <ThemedText type="smBold" webColor={WebColor.slate500} style={styles.east}>E</ThemedText>
            <View style={[styles.needle, { transform: [{ rotate: `${head}deg` }] }]}>
              <View style={styles.needleUp} />
              <View style={styles.needleDown} />
            </View>
          </View>

          <ThemedText type="mono" webColor={WebColor.emerald400} fontBlack trackingWidest style={styles.headingText}>
            {head.toFixed(0).padStart(3, '0')}° {dir}
          </ThemedText>
        </View>

        <View style={styles.grid}>
          <View style={styles.gridCard}>
            <ThemedText type="label" webColor={WebColor.slate400} trackingWidest>Accelerometer</ThemedText>
            <View style={styles.accelValues}>
              <ThemedText type="mono" webColor={WebColor.slate400}>X: <ThemedText type="mono" webColor={WebColor.white}>0.02</ThemedText> g</ThemedText>
              <ThemedText type="mono" webColor={WebColor.slate400}>Y: <ThemedText type="mono" webColor={WebColor.white}>0.98</ThemedText> g</ThemedText>
              <ThemedText type="mono" webColor={WebColor.slate400}>Z: <ThemedText type="mono" webColor={WebColor.white}>-0.05</ThemedText> g</ThemedText>
            </View>
          </View>
          <View style={styles.gridCard}>
            <ThemedText type="label" webColor={WebColor.slate400} trackingWidest>GPS Accuracy</ThemedText>
            <ThemedText type="mono" webColor={WebColor.emerald500} fontBlack style={styles.gpsValue}>± 2.5m</ThemedText>
            <ThemedText type="sm" webColor={WebColor.slate500}>Satellites: 12</ThemedText>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: WebColor.slate950, paddingBottom: BottomTabInset },
  content: { flex: 1, flexDirection: 'column', gap: Spacing.four, padding: Spacing.four },
  compassSection: { flex: 2, backgroundColor: WebColor.slate900, borderWidth: 1, borderColor: WebColor.slate800, borderRadius: 12, padding: Spacing.four, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  magnetometerTitle: { position: 'absolute', top: Spacing.four, left: Spacing.four, flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  compassCircle: { width: 256, height: 256, borderRadius: 128, borderWidth: 4, borderColor: WebColor.slate800, alignItems: 'center', justifyContent: 'center', backgroundColor: WebColor.slate950, shadowColor: WebColor.emerald500, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.1, shadowRadius: 30, elevation: 10 },
  north: { position: 'absolute', top: 8, left: 124 },
  south: { position: 'absolute', bottom: 8, left: 124 },
  west: { position: 'absolute', left: 8, top: 121 },
  east: { position: 'absolute', right: 8, top: 121 },
  needle: { width: 8, height: 192, flexDirection: 'column', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 8 },
  needleUp: { width: 0, height: 0, borderLeftWidth: 8, borderRightWidth: 8, borderBottomWidth: 96, borderLeftColor: 'transparent', borderRightColor: 'transparent', borderBottomColor: WebColor.red500 },
  needleDown: { width: 0, height: 0, borderLeftWidth: 8, borderRightWidth: 8, borderTopWidth: 96, borderLeftColor: 'transparent', borderRightColor: 'transparent', borderTopColor: WebColor.slate100 },
  headingText: { marginTop: Spacing.five, fontSize: 30 },
  grid: { flex: 1, flexDirection: 'row', gap: Spacing.four },
  gridCard: { flex: 1, backgroundColor: WebColor.slate900, borderWidth: 1, borderColor: WebColor.slate800, borderRadius: 12, padding: Spacing.three, justifyContent: 'space-between' },
  accelValues: { gap: 4 },
  gpsValue: { fontSize: 24 },
});
