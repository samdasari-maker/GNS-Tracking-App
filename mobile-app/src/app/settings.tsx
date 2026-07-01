import { useState, useEffect } from 'react';
import { ScrollView, StyleSheet, Pressable, Alert, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SymbolView } from 'expo-symbols';
import { ThemedText } from '@/components/themed-text';
import { useAuth } from '@/context/AuthContext';
import { BottomTabInset, Spacing, WebColor } from '@/constants/theme';
import { storage } from '@/services/storage';
import { pinService } from '@/services/pin';
import PinSetupScreen from './pin-setup';

export default function SettingsScreen() {
  const { user, logout } = useAuth();
  const [routeAlerts, setRouteAlerts] = useState(true);
  const [emergencyAlerts, setEmergencyAlerts] = useState(true);
  const [connectionAlerts, setConnectionAlerts] = useState(true);
  const [highContrast, setHighContrast] = useState(true);
  const [showPinSetup, setShowPinSetup] = useState(false);
  const [hasPin, setHasPin] = useState(false);

  useEffect(() => {
    pinService.hasPin().then(setHasPin);
  }, []);

  function handleReset() {
    Alert.alert('Reset Application', 'This will clear all stored data and log you out.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Reset',
        style: 'destructive',
        onPress: async () => {
          await storage.removeItem('auth_token');
          await storage.removeItem('auth_user');
          await logout();
        },
      },
    ]);
  }

  function handlePinAction() {
    if (hasPin) {
      Alert.alert('App Lock PIN', 'What would you like to do?', [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Change PIN',
          onPress: () => setShowPinSetup(true),
        },
        {
          text: 'Remove PIN',
          style: 'destructive',
          onPress: () => {
            Alert.alert('Remove PIN Lock', 'Are you sure? PIN protection will be disabled.', [
              { text: 'Cancel', style: 'cancel' },
              {
                text: 'Remove',
                style: 'destructive',
                onPress: async () => {
                  await pinService.removePin();
                  setHasPin(false);
                },
              },
            ]);
          },
        },
      ]);
    } else {
      setShowPinSetup(true);
    }
  }

  if (showPinSetup) {
    return (
      <PinSetupScreen
        isChange={hasPin}
        onComplete={() => { setShowPinSetup(false); setHasPin(true); }}
        onCancel={() => setShowPinSetup(false)}
      />
    );
  }

  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <View style={styles.header}>
        <SymbolView name="gearshape.fill" size={20} tintColor={WebColor.emerald500} />
        <ThemedText type="heading" webColor={WebColor.white} trackingWidest>APP SETTINGS</ThemedText>
      </View>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Account */}
        <View style={styles.card}>
          <ThemedText type="label" webColor={WebColor.emerald500}>ACCOUNT</ThemedText>
          <View style={styles.row}>
            <View style={styles.labelRow}>
              <SymbolView name="person.fill" size={14} tintColor={WebColor.slate500} />
              <ThemedText type="label" webColor={WebColor.slate500}>User</ThemedText>
            </View>
            <ThemedText type="sm" webColor={WebColor.white}>{user?.displayName || user?.username}</ThemedText>
          </View>
          <View style={styles.row}>
            <View style={styles.labelRow}>
              <SymbolView name="star.fill" size={14} tintColor={WebColor.slate500} />
              <ThemedText type="label" webColor={WebColor.slate500}>Role</ThemedText>
            </View>
            <ThemedText type="sm" webColor={WebColor.white}>{user?.role || 'user'}</ThemedText>
          </View>
        </View>

        {/* Accessibility */}
        <View style={styles.card}>
          <ThemedText type="smBold" webColor={WebColor.slate400} trackingWidest style={styles.sectionTitle}>Accessibility Features</ThemedText>
          <View style={styles.toggleRow}>
            <View style={{ flex: 1 }}>
              <ThemedText type="smBold" webColor={WebColor.white}>High Contrast Mode</ThemedText>
              <ThemedText type="sm" webColor={WebColor.slate500}>Increases visibility in harsh sunlight</ThemedText>
            </View>
            <Pressable onPress={() => setHighContrast(!highContrast)} style={[styles.switch, { backgroundColor: highContrast ? WebColor.emerald500 : WebColor.slate700 }]}>
              <View style={[styles.switchThumb, { left: highContrast ? 24 : 2 }]} />
            </Pressable>
          </View>
          <View style={[styles.toggleRow, { borderBottomWidth: 0 }]}>
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.two }}>
                <ThemedText type="smBold" webColor={WebColor.white}>Screen Reader Support</ThemedText>
              </View>
              <ThemedText type="sm" webColor={WebColor.slate500}>Enables VoiceOver/TalkBack labels</ThemedText>
            </View>
            <View style={styles.activeBadge}>
              <ThemedText type="sm" webColor={WebColor.emerald500} fontBlack>ACTIVE</ThemedText>
            </View>
          </View>
        </View>

        {/* Notifications */}
        <View style={styles.card}>
          <ThemedText type="smBold" webColor={WebColor.slate400} trackingWidest style={styles.sectionTitle}>Notifications</ThemedText>
          <ToggleRow label="Route Alerts" value={routeAlerts} onToggle={setRouteAlerts} />
          <ToggleRow label="Emergency Alerts" value={emergencyAlerts} onToggle={setEmergencyAlerts} />
          <ToggleRow label="Connection Alerts" value={connectionAlerts} onToggle={setConnectionAlerts} />
        </View>

        {/* Offline Storage */}
        <View style={styles.card}>
          <ThemedText type="smBold" webColor={WebColor.slate400} trackingWidest style={styles.sectionTitle}>Offline Storage</ThemedText>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.three, marginBottom: Spacing.three }}>
            <SymbolView name="externaldrive.fill" size={32} tintColor={WebColor.blue500} />
            <View>
              <ThemedText type="smBold" webColor={WebColor.white}>Local Cache</ThemedText>
              <ThemedText type="sm" webColor={WebColor.slate500}>14.2 MB Used / 500 MB Available</ThemedText>
            </View>
          </View>
          <Pressable onPress={handleReset}>
            <ThemedText type="smBold" webColor={WebColor.red500}>Clear Local Database</ThemedText>
          </Pressable>
        </View>

        {/* Security */}
        <View style={styles.card}>
          <ThemedText type="smBold" webColor={WebColor.slate400} trackingWidest style={styles.sectionTitle}>Security</ThemedText>
          <Pressable style={styles.chevronRow} onPress={handlePinAction}>
            <View style={{ flex: 1 }}>
              <ThemedText type="smBold" webColor={WebColor.white}>App Lock PIN</ThemedText>
              <ThemedText type="sm" webColor={hasPin ? WebColor.emerald500 : WebColor.slate500}>
                {hasPin ? 'PIN Enabled' : 'Not Set'}
              </ThemedText>
            </View>
            <SymbolView name="chevron.right" size={16} tintColor={WebColor.slate500} />
          </Pressable>
        </View>

        {/* Actions */}
        <Pressable onPress={handleReset} style={({ pressed }) => [styles.resetBtn, { opacity: pressed ? 0.7 : 1 }]}>
          <SymbolView name="arrow.counterclockwise.circle.fill" size={16} tintColor={WebColor.red500} />
          <ThemedText style={{ color: WebColor.red500, fontWeight: '700' }}>RESET APPLICATION</ThemedText>
        </Pressable>

        <Pressable onPress={logout} style={({ pressed }) => [styles.logoutBtn, { opacity: pressed ? 0.7 : 1 }]}>
          <SymbolView name="power" size={16} tintColor="#fff" />
          <ThemedText style={{ color: '#fff', fontWeight: '700' }}>LOG OUT</ThemedText>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

function ToggleRow({ label, value, onToggle }: { label: string; value: boolean; onToggle: (v: boolean) => void }) {
  return (
    <Pressable style={styles.toggleRow} onPress={() => onToggle(!value)}>
      <ThemedText type="sm" webColor={WebColor.white}>{label}</ThemedText>
      <View style={[styles.togglePill, { backgroundColor: value ? 'rgba(16,185,129,0.2)' : 'rgba(148,163,184,0.15)' }]}>
        <View style={[styles.toggleDot, { backgroundColor: value ? WebColor.emerald500 : WebColor.slate400 }]} />
        <ThemedText type="sm" webColor={value ? WebColor.emerald500 : WebColor.slate400} style={{ fontSize: 10 }}>
          {value ? 'ON' : 'OFF'}
        </ThemedText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: WebColor.slate950, paddingHorizontal: Spacing.three, paddingBottom: BottomTabInset + Spacing.three },
  header: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two, paddingVertical: Spacing.two },
  scroll: { gap: Spacing.four, paddingBottom: Spacing.six },
  card: { backgroundColor: WebColor.slate900, borderWidth: 1, borderColor: WebColor.slate800, borderRadius: 12, padding: Spacing.three, gap: Spacing.two },
  sectionTitle: { borderBottomWidth: 1, borderBottomColor: WebColor.slate800, paddingBottom: Spacing.two, marginBottom: Spacing.one },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: Spacing.one },
  labelRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  toggleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: Spacing.two, borderBottomWidth: 1, borderBottomColor: 'rgba(30,41,59,0.5)' },
  togglePill: { flexDirection: 'row', alignItems: 'center', gap: Spacing.one, paddingHorizontal: Spacing.two, paddingVertical: Spacing.half, borderRadius: 12 },
  toggleDot: { width: 8, height: 8, borderRadius: 4 },
  activeBadge: { backgroundColor: 'rgba(16,185,129,0.1)', paddingHorizontal: Spacing.two, paddingVertical: Spacing.half, borderRadius: Spacing.one },
  switch: { width: 48, height: 24, borderRadius: 12, position: 'relative', justifyContent: 'center' },
  switchThumb: { width: 20, height: 20, borderRadius: 10, backgroundColor: WebColor.white, position: 'absolute' },
  chevronRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: Spacing.two },
  resetBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.one,
    paddingVertical: Spacing.three, borderRadius: Spacing.two, borderWidth: 1, borderColor: WebColor.red500,
  },
  logoutBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.one,
    paddingVertical: Spacing.three, borderRadius: Spacing.two, backgroundColor: WebColor.red500,
  },
});
