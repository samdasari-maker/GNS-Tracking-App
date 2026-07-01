import { useEffect, useRef } from 'react';
import { View, Animated, Easing, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SymbolView } from 'expo-symbols';
import { ThemedText } from '@/components/themed-text';
import { useTracking } from '@/context/TrackingContext';
import { useAuth } from '@/context/AuthContext';
import { Spacing, WebColor } from '@/constants/theme';

export default function LiveMapScreen() {
  const { soldier, connected } = useTracking();
  const { user } = useAuth();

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
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0,
          duration: 1000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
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
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: WebColor.slate950 }}>
      {/* Header */}
      <View style={{ height: 64, borderBottomWidth: 1, borderBottomColor: WebColor.slate800, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 24, backgroundColor: WebColor.slate900 }}>
        <ThemedText type="title" webColor={WebColor.white} fontBlack trackingWidest>LIVE MAP</ThemedText>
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

      {/* Map Card */}
      <View style={{ flex: 1, padding: Spacing.three }}>
        <View style={{ flex: 1, backgroundColor: WebColor.slate900, borderWidth: 1, borderColor: WebColor.slate800, borderRadius: 12, padding: Spacing.three, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', shadowColor: WebColor.black, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.25, shadowRadius: 12, elevation: 8 }}>

          {/* Radial gradient overlay */}
          <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: WebColor.emerald500, opacity: 0.05 }} />

          {/* Grid overlay */}
          <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}>
            {gridLines}
          </View>

          {/* Center content */}
          <View style={{ zIndex: 10, alignItems: 'center' }}>
            <Animated.View style={{ transform: [{ rotate: spinInterpolate }] }}>
              <SymbolView name="scope" size={64} tintColor={WebColor.slate700} />
            </Animated.View>
            <ThemedText type="title" webColor={WebColor.slate500} fontBlack trackingWidest style={{ marginTop: Spacing.three }}>LIVE TRACKING</ThemedText>
          </View>

          {/* Soldier pin */}
          <View style={{ position: 'absolute', zIndex: 20, alignItems: 'center', top: '40%', left: '55%' }}>
            <View style={{ backgroundColor: WebColor.slate950, paddingHorizontal: Spacing.two, paddingVertical: Spacing.one, borderRadius: 4, borderWidth: 1, borderColor: WebColor.emerald500 + '80', marginBottom: Spacing.one }}>
              <ThemedText type="mono" webColor={WebColor.emerald400} style={{ fontSize: 10 }}>{soldier?.deviceId || 'SOLDIER_01'}</ThemedText>
            </View>
            <Animated.View style={{ opacity: soldierPinOpacity, shadowColor: WebColor.emerald500, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.8, shadowRadius: 8 }}>
              <SymbolView name="mappin" size={24} tintColor={WebColor.emerald500} />
            </Animated.View>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}
