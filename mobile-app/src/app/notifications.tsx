import { useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SymbolView } from 'expo-symbols';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, Spacing, WebColor } from '@/constants/theme';

interface Notification {
  id: string;
  type: 'route' | 'connection' | 'emergency' | 'info';
  title: string;
  message: string;
  time: string;
  read: boolean;
}

const initialNotifications: Notification[] = [
  { id: '1', type: 'info', title: 'System Ready', message: 'Device connected to base camp', time: '2m ago', read: false },
  { id: '2', type: 'route', title: 'Route Available', message: 'Admin assigned a new route', time: '15m ago', read: false },
  { id: '3', type: 'connection', title: 'Connection Lost', message: 'Device disconnected briefly', time: '1h ago', read: true },
];

const iconMap = {
  route: 'signpost.right.fill' as const,
  connection: 'antenna.radiowaves.left.and.right' as const,
  emergency: 'exclamationmark.triangle.fill' as const,
  info: 'info.circle.fill' as const,
};

const colorMap = { route: WebColor.yellow400, connection: WebColor.blue500, emergency: WebColor.red500, info: WebColor.emerald500 };

export default function NotificationsScreen() {
  const [notifications, setNotifications] = useState(initialNotifications);

  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <ThemedView style={styles.header}>
        <SymbolView name="bell.fill" size={20} tintColor={WebColor.red500} />
        <ThemedText type="heading" webColor={WebColor.white} trackingWidest>NOTIFICATIONS</ThemedText>
      </ThemedView>

      <FlatList
        data={notifications}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.empty}>
            <SymbolView name="bell.slash" size={32} tintColor={WebColor.slate400} />
            <ThemedText type="sm" webColor={WebColor.slate500}>No notifications</ThemedText>
          </View>
        }
        renderItem={({ item }) => (
          <View style={[styles.item, !item.read && styles.unread, { borderLeftColor: colorMap[item.type] }]}>
            <View style={styles.iconWrap}>
              <SymbolView name={iconMap[item.type]} size={20} tintColor={colorMap[item.type]} />
            </View>
            <View style={styles.itemContent}>
              <ThemedText type="smBold" webColor={WebColor.white}>{item.title}</ThemedText>
              <ThemedText type="sm" webColor={WebColor.slate500}>{item.message}</ThemedText>
              <ThemedText type="sm" webColor={WebColor.slate500} style={{ fontSize: 10, opacity: 0.5 }}>{item.time}</ThemedText>
            </View>
            {!item.read && <View style={[styles.dot, { backgroundColor: colorMap[item.type] }]} />}
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: WebColor.slate950 },
  header: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two, paddingHorizontal: Spacing.three, paddingVertical: Spacing.two },
  list: { padding: Spacing.three, gap: Spacing.two, paddingBottom: BottomTabInset + Spacing.three },
  empty: { alignItems: 'center', paddingVertical: Spacing.six, gap: Spacing.two },
  item: {
    flexDirection: 'row', gap: Spacing.two, padding: 16, borderRadius: 12,
    borderLeftWidth: 3, backgroundColor: WebColor.slate900,
    borderWidth: 1, borderColor: WebColor.slate800,
    borderLeftColor: WebColor.emerald500,
  },
  unread: { borderLeftWidth: 3 },
  iconWrap: { paddingTop: Spacing.half },
  itemContent: { flex: 1, gap: 2 },
  dot: { width: 8, height: 8, borderRadius: 4, marginTop: Spacing.half },
});
