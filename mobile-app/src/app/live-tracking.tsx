import { useRef, useEffect } from 'react';
import { StyleSheet, View, Pressable, Animated, Easing } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SymbolView } from 'expo-symbols';
import { ThemedText } from '@/components/themed-text';
import { useTracking } from '@/context/TrackingContext';
import { Spacing, WebColor } from '@/constants/theme';

export default function LiveTrackingScreen() {
  const { soldier, connected } = useTracking();
  const telemetry = soldier?.telemetry;
  const hasLocation = telemetry?.lat != null && telemetry?.lon != null;

  const spinAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const spin = Animated.loop(
      Animated.timing(spinAnim, {
        toValue: 1,
        duration: 10000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );
    spin.start();
    return () => spin.stop();
  }, []);

  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1, duration: 1000, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 0, duration: 1000, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ])
    );
    pulse.start();
    return () => pulse.stop();
  }, []);

  const spinInterpolate = spinAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const soldierPinOpacity = pulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.6, 1],
  });

  const gridLines: any[] = [];
  for (let i = 0; i < 20; i++) {
    gridLines.push(
      <View key={`h-${i}`} style={{ position: 'absolute', left: 0, right: 0, top: i * 40, height: 1, backgroundColor: WebColor.slate800 }} />
    );
    gridLines.push(
      <View key={`v-${i}`} style={{ position: 'absolute', top: 0, bottom: 0, left: i * 40, width: 1, backgroundColor: WebColor.slate800 }} />
    );
  }

  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      {/* Header */}
      <View style={styles.headerBar}>
        <ThemedText type="title" webColor={WebColor.white} fontBlack trackingWidest>LIVE TRACKING</ThemedText>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
          <Pressable style={{ position: 'relative', padding: Spacing.two }}>
            <SymbolView name="bell.fill" size={20} tintColor={WebColor.slate400} />
            <View style={{ position: 'absolute', top: 4, right: 4, width: 8, height: 8, borderRadius: 4, backgroundColor: WebColor.red500 }} />
          </Pressable>
          <Pressable style={{ padding: Spacing.two }}>
            <SymbolView name="lock.fill" size={20} tintColor={WebColor.slate400} />
          </Pressable>
        </View>
      </View>

      {/* Map Radar View (no external API key needed) */}
      <View style={styles.mapWrapper}>
        <View style={{ flex: 1, backgroundColor: WebColor.slate900, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }}>
          {/* Radial overlay */}
          <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: WebColor.emerald500, opacity: 0.05 }} />
          {/* Grid overlay */}
          <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}>
            {gridLines}
          </View>
          {/* Scanning radar ring */}
          <Animated.View style={{ transform: [{ rotate: spinInterpolate }] }}>
            <SymbolView name="scope" size={80} tintColor={WebColor.slate700} />
          </Animated.View>
          {/* Soldier pin */}
          <View style={{ position: 'absolute', zIndex: 20, alignItems: 'center', top: '35%', left: '55%' }}>
            <View style={{ backgroundColor: WebColor.slate950, paddingHorizontal: Spacing.two, paddingVertical: Spacing.one, borderRadius: 4, borderWidth: 1, borderColor: WebColor.emerald500 + '80', marginBottom: Spacing.one }}>
              <ThemedText type="mono" webColor={WebColor.emerald400} style={{ fontSize: 10 }}>{soldier?.deviceId || 'SOLDIER_01'}</ThemedText>
            </View>
            <Animated.View style={{ opacity: soldierPinOpacity, shadowColor: WebColor.emerald500, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.8, shadowRadius: 8 }}>
              <SymbolView name="mappin" size={28} tintColor={WebColor.emerald500} />
            </Animated.View>
          </View>
        </View>

        {/* Soldier Info Overlay */}
        <View style={styles.overlayTopleft} pointerEvents="none">
          <ThemedText type="mono" webColor={WebColor.emerald400} style={{ fontSize: 10 }}>
            {soldier?.deviceId || 'SOLDIER_01'}
          </ThemedText>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.one, marginTop: 2 }}>
            <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: connected ? WebColor.emerald500 : WebColor.red500 }} />
            <ThemedText type="sm" webColor={connected ? WebColor.emerald400 : WebColor.red500} style={{ fontSize: 9 }} fontBlack>
              {connected ? 'TRACKING ACTIVE' : 'NO SIGNAL'}
            </ThemedText>
          </View>
        </View>

        {/* Grid Reference - Bottom Left */}
        <View style={styles.overlayBottomLeft} pointerEvents="none">
          <ThemedText type="mono" webColor={WebColor.slate400} style={{ fontSize: 9 }}>
            GRID: {telemetry?.lat?.toFixed(4) ?? '--'}, {telemetry?.lon?.toFixed(4) ?? '--'}
          </ThemedText>
        </View>

        {/* Connection Status - Bottom Right */}
        <View style={styles.overlayBottomRight} pointerEvents="none">
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.one }}>
            <ThemedText type="sm" webColor={connected ? WebColor.emerald400 : WebColor.red500} style={{ fontSize: 9 }}>
              {connected ? 'LINK ACTIVE' : 'NO SIGNAL'}
            </ThemedText>
          </View>
        </View>
      </View>

      {/* Bottom Status Panel */}
      <View style={styles.statusBar}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.two }}>
          <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: WebColor.emerald500 }} />
          <ThemedText type="smBold" webColor={WebColor.emerald500} trackingWidest>
            TRACKING ACTIVE
          </ThemedText>
        </View>
        <ThemedText type="mono" webColor={WebColor.slate400}>
          {telemetry?.lat?.toFixed(6) ?? '--'},{telemetry?.lon?.toFixed(6) ?? '--'}
        </ThemedText>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: WebColor.slate950 },
  headerBar: {
    height: 64,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    backgroundColor: WebColor.slate900,
    borderBottomWidth: 1,
    borderBottomColor: WebColor.slate800,
  },
  mapWrapper: {
    flex: 1,
    margin: Spacing.two,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: WebColor.slate800,
  },
  overlayTopleft: {
    position: 'absolute',
    top: 12,
    left: 12,
    backgroundColor: WebColor.slate950,
    borderWidth: 1,
    borderColor: WebColor.emerald500 + '40',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  overlayBottomLeft: {
    position: 'absolute',
    bottom: 12,
    left: 12,
    backgroundColor: WebColor.slate950,
    borderWidth: 1,
    borderColor: WebColor.slate800,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  overlayBottomRight: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    backgroundColor: WebColor.slate950,
    borderWidth: 1,
    borderColor: WebColor.slate800,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  statusBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: WebColor.slate900,
    borderWidth: 1,
    borderColor: WebColor.slate800,
    borderRadius: 12,
    marginHorizontal: Spacing.two,
    marginBottom: Spacing.two,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
});
