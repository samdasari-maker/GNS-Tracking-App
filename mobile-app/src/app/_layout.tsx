import { useEffect, useState } from 'react';
import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router';
import { useColorScheme, ActivityIndicator, View } from 'react-native';
import { useTheme } from '@/hooks/use-theme';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { TrackingProvider } from '@/context/TrackingContext';
import LoginScreen from './login';
import PinUnlockScreen from './pin-unlock';
import PinSetupScreen from './pin-setup';
import AppTabs from '@/components/app-tabs';
import { pinService } from '@/services/pin';

function RootContent() {
  const { user, loading, logout } = useAuth();
  const theme = useTheme();
  const [pinState, setPinState] = useState<'missing' | 'locked' | 'unlocked'>('missing');

  useEffect(() => {
    if (user) {
      pinService.hasPin().then((exists) => {
        setPinState(exists ? 'locked' : 'missing');
      });
    }
  }, [user]);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: theme.background }}>
        <ActivityIndicator size="large" color="#10b981" />
      </View>
    );
  }

  if (!user) {
    return <LoginScreen />;
  }

  if (pinState === 'locked') {
    return (
      <PinUnlockScreen
        onUnlock={() => setPinState('unlocked')}
        onLogout={async () => { await logout(); }}
      />
    );
  }

  if (pinState === 'missing') {
    return (
      <PinSetupScreen
        onComplete={() => setPinState('unlocked')}
      />
    );
  }

  return (
    <TrackingProvider>
      <AppTabs />
    </TrackingProvider>
  );
}

export default function RootLayout() {
  const colorScheme = useColorScheme();
  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <AuthProvider>
        <RootContent />
      </AuthProvider>
    </ThemeProvider>
  );
}
