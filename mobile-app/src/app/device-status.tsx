import { StyleSheet, View, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SymbolView } from 'expo-symbols';
import { ThemedText } from '@/components/themed-text';
import { useTracking } from '@/context/TrackingContext';
import { BottomTabInset, Spacing, WebColor } from '@/constants/theme';

export default function DeviceStatusScreen() {
  const { soldier, connected, deviceId } = useTracking();
  const s = soldier;

  const batteryPct = s?.diagnostics?.batteryPct;
  const batteryColor = batteryPct != null ? (batteryPct > 50 ? WebColor.emerald500 : batteryPct > 20 ? WebColor.yellow400 : WebColor.red500) : WebColor.slate500;
  const locationAvail = s?.telemetry?.lat != null && s?.telemetry?.lon != null;
  const statusColor = s?.status === 'ACTIVE' ? WebColor.emerald500 : WebColor.yellow400;

  const logLines = [
    { text: `[SYSTEM] App Version 1.0.4 - Build 8829`, color: WebColor.slate500 },
    { text: `[INIT] Local Database Mounted`, color: WebColor.slate500 },
    { text: `[DEV] Device ${deviceId || s?.deviceId || 'N/A'}`, color: WebColor.slate500 },
    { text: connected ? `[NET] MQTT CONNECTION SUCCESS` : `[NET] Connecting to local Mosquitto on wlan0...`, color: connected ? WebColor.emerald500 : WebColor.blue500 },
    { text: batteryPct != null ? `[PWR] Battery at ${batteryPct}%` : `[PWR] Battery status unknown`, color: batteryColor },
    { text: locationAvail ? `[GPS] FIX OBTAINED (${s!.telemetry!.lat!.toFixed(4)}, ${s!.telemetry!.lon!.toFixed(4)})` : `[GPS] Polling hardware sensor...`, color: locationAvail ? WebColor.emerald500 : WebColor.yellow400 },
    { text: `[STATUS] ${s?.status || 'STANDBY'}`, color: statusColor },
    { text: s?.lastSeen ? `[TIME] Last update: ${new Date(s.lastSeen).toLocaleTimeString()}` : `[TIME] No recent updates`, color: WebColor.slate500 },
    { text: `Waiting for incoming telemetry streams...`, color: WebColor.slate400, marginTop: Spacing.two },
  ];

  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <View style={styles.header}>
        <SymbolView name="terminal.fill" size={20} tintColor={WebColor.emerald500} />
        <ThemedText type="heading" webColor={WebColor.white} trackingWidest>DEVICE STATUS</ThemedText>
      </View>

      <View style={styles.terminalCard}>
        <View style={styles.terminalHeader}>
          <SymbolView name="terminal" size={16} tintColor={WebColor.emerald500} />
          <ThemedText type="smBold" webColor={WebColor.slate400} trackingWidest>System Diagnostics & Logs</ThemedText>
        </View>

        <View style={styles.terminalBody}>
          {logLines.map((line, i) => (
            <ThemedText
              key={i}
              type="mono"
              webColor={line.color}
              style={[styles.logLine, line.marginTop != null && { marginTop: line.marginTop }]}
            >
              {line.text}
            </ThemedText>
          ))}
        </View>

        <View style={styles.terminalFooter}>
          <Pressable style={styles.footerBtn}>
            <ThemedText type="smBold" webColor={WebColor.white} style={{ fontSize: 11 }}>EXPORT LOGS</ThemedText>
          </Pressable>
          <Pressable style={[styles.footerBtn, { backgroundColor: 'rgba(127,29,29,0.3)', borderColor: 'rgba(220,38,38,0.5)' }]}>
            <ThemedText type="smBold" webColor={WebColor.red500} style={{ fontSize: 11 }}>RESET HARDWARE</ThemedText>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: WebColor.slate950, paddingHorizontal: Spacing.three, gap: Spacing.three, paddingBottom: BottomTabInset + Spacing.three },
  header: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two, paddingVertical: Spacing.two },
  terminalCard: { backgroundColor: '#0a0a0a', borderWidth: 1, borderColor: WebColor.slate800, borderRadius: 12, padding: Spacing.three, flex: 1 },
  terminalHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two, borderBottomWidth: 1, borderBottomColor: WebColor.slate800, paddingBottom: Spacing.two, marginBottom: Spacing.two },
  terminalBody: { flex: 1, backgroundColor: WebColor.black, padding: Spacing.two, overflow: 'hidden' },
  logLine: { fontSize: 11, lineHeight: 18 },
  terminalFooter: { flexDirection: 'row', gap: Spacing.two, marginTop: Spacing.three },
  footerBtn: { flex: 1, backgroundColor: WebColor.slate800, paddingVertical: Spacing.two, borderRadius: Spacing.one, alignItems: 'center' },
});
