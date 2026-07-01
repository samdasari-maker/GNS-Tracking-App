import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const PIN_KEY = 'app_pin';
const BIOMETRIC_KEY = 'app_biometric';

const isWeb = Platform.OS === 'web';

async function getPin(): Promise<string | null> {
  if (isWeb) {
    return localStorage.getItem(PIN_KEY);
  }
  try {
    return await SecureStore.getItemAsync(PIN_KEY);
  } catch {
    return null;
  }
}

async function setPin(pin: string): Promise<void> {
  if (isWeb) {
    localStorage.setItem(PIN_KEY, pin);
    return;
  }
  await SecureStore.setItemAsync(PIN_KEY, pin);
}

async function removePin(): Promise<void> {
  if (isWeb) {
    localStorage.removeItem(PIN_KEY);
    return;
  }
  await SecureStore.deleteItemAsync(PIN_KEY);
}

async function hasPin(): Promise<boolean> {
  const pin = await getPin();
  return pin !== null;
}

async function verifyPin(pin: string): Promise<boolean> {
  const stored = await getPin();
  if (!stored) return false;
  return stored === pin;
}

async function setBiometricEnabled(enabled: boolean): Promise<void> {
  if (isWeb) {
    localStorage.setItem(BIOMETRIC_KEY, enabled ? 'true' : 'false');
    return;
  }
  await SecureStore.setItemAsync(BIOMETRIC_KEY, enabled ? 'true' : 'false');
}

async function isBiometricEnabled(): Promise<boolean> {
  if (isWeb) {
    return localStorage.getItem(BIOMETRIC_KEY) === 'true';
  }
  try {
    const val = await SecureStore.getItemAsync(BIOMETRIC_KEY);
    return val === 'true';
  } catch {
    return false;
  }
}

export const pinService = { getPin, setPin, removePin, hasPin, verifyPin, setBiometricEnabled, isBiometricEnabled };
