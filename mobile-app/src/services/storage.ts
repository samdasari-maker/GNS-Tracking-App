import { Platform } from 'react-native';

const isWeb = Platform.OS === 'web';

async function getItem(key: string): Promise<string | null> {
  if (isWeb) {
    return localStorage.getItem(key);
  }
  const AsyncStorage = await import('@react-native-async-storage/async-storage').then(m => m.default);
  return AsyncStorage.getItem(key);
}

async function setItem(key: string, value: string): Promise<void> {
  if (isWeb) {
    localStorage.setItem(key, value);
    return;
  }
  const AsyncStorage = await import('@react-native-async-storage/async-storage').then(m => m.default);
  return AsyncStorage.setItem(key, value);
}

async function removeItem(key: string): Promise<void> {
  if (isWeb) {
    localStorage.removeItem(key);
    return;
  }
  const AsyncStorage = await import('@react-native-async-storage/async-storage').then(m => m.default);
  return AsyncStorage.removeItem(key);
}

export const storage = { getItem, setItem, removeItem };
