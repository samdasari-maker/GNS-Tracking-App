import { useState, useCallback } from 'react';
import { View, Pressable, Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SymbolView } from 'expo-symbols';
import { ThemedText } from '@/components/themed-text';
import { Spacing, WebColor } from '@/constants/theme';
import { pinService } from '@/services/pin';

const PIN_LENGTH = 4;

interface Props {
  onUnlock: () => void;
  onLogout: () => void;
}

export default function PinUnlockScreen({ onUnlock, onLogout }: Props) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [shakeAnim] = useState(() => new Animated.Value(0));

  const handlePress = useCallback(async (digit: string) => {
    if (error) setError('');
    if (pin.length >= PIN_LENGTH) return;
    const newPin = pin + digit;
    setPin(newPin);
    if (newPin.length === PIN_LENGTH) {
      const valid = await pinService.verifyPin(newPin);
      if (valid) {
        onUnlock();
      } else {
        setError('Incorrect PIN');
        Animated.sequence([
          Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
          Animated.timing(shakeAnim, { toValue: -10, duration: 50, useNativeDriver: true }),
          Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
          Animated.timing(shakeAnim, { toValue: 0, duration: 50, useNativeDriver: true }),
        ]).start();
        setTimeout(() => { setPin(''); setError(''); }, 800);
      }
    }
  }, [pin, error, onUnlock, shakeAnim]);

  const handleDelete = useCallback(() => {
    if (error) setError('');
    setPin(prev => prev.slice(0, -1));
  }, [error]);

  const renderDots = () => {
    const dots = [];
    for (let i = 0; i < PIN_LENGTH; i++) {
      dots.push(
        <View
          key={i}
          style={{
            width: 16, height: 16, borderRadius: 8,
            borderWidth: 2,
            borderColor: i < pin.length ? WebColor.emerald500 : WebColor.slate700,
            backgroundColor: i < pin.length ? WebColor.emerald500 : 'transparent',
            marginHorizontal: 6,
          }}
        />
      );
    }
    return dots;
  };

  const keys = [
    ['1', '2', '3'],
    ['4', '5', '6'],
    ['7', '8', '9'],
  ];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: WebColor.slate950 }}>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 }}>
        <SymbolView name="shield.fill" size={48} tintColor={WebColor.emerald500} />
        <ThemedText type="title" webColor={WebColor.white} fontBlack trackingWidest style={{ fontSize: 26, marginTop: Spacing.three }}>
          NEXT DEFENCE
        </ThemedText>
        <ThemedText type="label" webColor={WebColor.slate400} trackingWidest style={{ fontSize: 11, marginTop: Spacing.two, marginBottom: Spacing.six }}>
          ENTER APP PIN
        </ThemedText>

        <Animated.View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.four, transform: [{ translateX: shakeAnim }] }}>
          {renderDots()}
        </Animated.View>

        {error ? (
          <ThemedText type="sm" webColor={WebColor.red500} style={{ marginBottom: Spacing.three }}>
            {error}
          </ThemedText>
        ) : null}

        <View style={{ gap: Spacing.three }}>
          {keys.map((row) => (
            <View key={row[0]} style={{ flexDirection: 'row', gap: Spacing.three }}>
              {row.map((key) => (
                <Pressable
                  key={key}
                  onPress={() => handlePress(key)}
                  style={({ pressed }) => ({
                    width: 80, height: 64, borderRadius: 12,
                    backgroundColor: pressed ? WebColor.slate700 : WebColor.slate900,
                    borderWidth: 1, borderColor: WebColor.slate800,
                    alignItems: 'center', justifyContent: 'center',
                  })}
                >
                  <ThemedText type="title" webColor={WebColor.white} fontBlack style={{ fontSize: 24 }}>
                    {key}
                  </ThemedText>
                </Pressable>
              ))}
            </View>
          ))}
          <View style={{ flexDirection: 'row', gap: Spacing.three }}>
            <View style={{ width: 80 }} />
            <Pressable
              onPress={() => handlePress('0')}
              style={({ pressed }) => ({
                width: 80, height: 64, borderRadius: 12,
                backgroundColor: pressed ? WebColor.slate700 : WebColor.slate900,
                borderWidth: 1, borderColor: WebColor.slate800,
                alignItems: 'center', justifyContent: 'center',
              })}
            >
              <ThemedText type="title" webColor={WebColor.white} fontBlack style={{ fontSize: 24 }}>
                0
              </ThemedText>
            </Pressable>
            <Pressable
              onPress={handleDelete}
              style={({ pressed }) => ({
                width: 80, height: 64, borderRadius: 12,
                backgroundColor: pressed ? WebColor.slate700 : WebColor.slate900,
                borderWidth: 1, borderColor: WebColor.slate800,
                alignItems: 'center', justifyContent: 'center',
              })}
            >
              <SymbolView name="delete.left.fill" size={24} tintColor={WebColor.slate400} />
            </Pressable>
          </View>
        </View>

        <Pressable onPress={onLogout} style={{ marginTop: Spacing.six }}>
          <ThemedText type="sm" webColor={WebColor.slate500}>
            Forgot PIN? Log in again
          </ThemedText>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
