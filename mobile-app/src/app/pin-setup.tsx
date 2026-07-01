import { useState, useCallback } from 'react';
import { View, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SymbolView } from 'expo-symbols';
import { ThemedText } from '@/components/themed-text';
import { Spacing, WebColor } from '@/constants/theme';
import { pinService } from '@/services/pin';

const PIN_LENGTH = 4;

interface Props {
  onComplete: () => void;
  onCancel?: () => void;
  isChange?: boolean;
}

export default function PinSetupScreen({ onComplete, onCancel, isChange }: Props) {
  const [step, setStep] = useState<'enter' | 'confirm'>('enter');
  const [firstPin, setFirstPin] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  const handlePress = useCallback(async (digit: string) => {
    if (error) setError('');
    if (pin.length >= PIN_LENGTH) return;
    const newPin = pin + digit;
    setPin(newPin);
    if (newPin.length === PIN_LENGTH) {
      if (step === 'enter') {
        setFirstPin(newPin);
        setPin('');
        setStep('confirm');
      } else {
        if (newPin === firstPin) {
          await pinService.setPin(newPin);
          onComplete();
        } else {
          setError('PINs do not match');
          setTimeout(() => {
            setPin('');
            setFirstPin('');
            setStep('enter');
            setError('');
          }, 1200);
        }
      }
    }
  }, [pin, error, step, firstPin, onComplete]);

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
        {onCancel ? (
          <Pressable onPress={onCancel} style={{ position: 'absolute', top: 16, left: 16, padding: Spacing.two }}>
            <SymbolView name="xmark.circle.fill" size={28} tintColor={WebColor.slate500} />
          </Pressable>
        ) : null}

        <SymbolView name="lock.shield.fill" size={48} tintColor={WebColor.emerald500} />
        <ThemedText type="title" webColor={WebColor.white} fontBlack trackingWidest style={{ fontSize: 22, marginTop: Spacing.three }}>
          {isChange ? 'CHANGE APP PIN' : 'SET APP PIN'}
        </ThemedText>
        <ThemedText type="label" webColor={WebColor.slate400} trackingWidest style={{ fontSize: 11, marginTop: Spacing.two, marginBottom: Spacing.six }}>
          {step === 'enter' ? 'ENTER NEW PIN' : 'CONFIRM NEW PIN'}
        </ThemedText>

        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.four }}>
          {renderDots()}
        </View>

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
      </View>
    </SafeAreaView>
  );
}
