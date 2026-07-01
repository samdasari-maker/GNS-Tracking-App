import { useState } from 'react';
import { StyleSheet, TextInput, Pressable, KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SymbolView } from 'expo-symbols';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useAuth } from '@/context/AuthContext';
import { Spacing, WebColor } from '@/constants/theme';

export default function LoginScreen() {
  const { login, register } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [isRegister, setIsRegister] = useState(false);

  async function handleSubmit() {
    if (!username.trim() || !password.trim()) {
      setError('Fill in all fields');
      return;
    }
    setLoading(true);
    setError('');
    const err = isRegister
      ? await register(username.trim(), password.trim())
      : await login(username.trim(), password.trim());
    if (err) setError(err);
    setLoading(false);
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: WebColor.slate950 }}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={styles.container}>
            <SymbolView name="shield.fill" size={48} tintColor={WebColor.emerald500} />
            <ThemedText type="title" webColor={WebColor.white} fontBlack trackingWidest style={{ fontSize: 30 }}>
              NEXT DEFENCE
            </ThemedText>
            <ThemedText type="sm" webColor={WebColor.emerald500} trackingWidest style={{ fontSize: 11, letterSpacing: 3, marginBottom: 24 }}>
              TACTICAL TRACKER
            </ThemedText>

            <View style={styles.card}>
              <ThemedText type="label" webColor={WebColor.slate500} style={styles.sectionTitle}>
                {isRegister ? 'REGISTER' : 'LOGIN'}
              </ThemedText>

              {error ? (
                <View style={styles.errorBox}>
                  <SymbolView name="exclamationmark.triangle.fill" size={14} tintColor={WebColor.red500} />
                  <ThemedText type="sm" webColor={WebColor.red500}>
                    {error}
                  </ThemedText>
                </View>
              ) : null}

              <TextInput
                style={[styles.input, { color: WebColor.white, borderColor: WebColor.slate700, backgroundColor: WebColor.slate800 }]}
                placeholder="Username"
                placeholderTextColor={WebColor.slate500}
                value={username}
                onChangeText={setUsername}
                autoCapitalize="none"
                autoCorrect={false}
              />
              <TextInput
                style={[styles.input, { color: WebColor.white, borderColor: WebColor.slate700, backgroundColor: WebColor.slate800 }]}
                placeholder="Password"
                placeholderTextColor={WebColor.slate500}
                value={password}
                onChangeText={setPassword}
                secureTextEntry
              />

              <Pressable
                style={({ pressed }) => [
                  styles.button,
                  { opacity: pressed ? 0.8 : 1 },
                ]}
                onPress={handleSubmit}
                disabled={loading}
              >
                <SymbolView name="lock.fill" size={16} tintColor="#fff" />
                <ThemedText style={styles.buttonText}>
                  {loading ? 'Please wait...' : isRegister ? 'REGISTER' : 'LOG IN'}
                </ThemedText>
              </Pressable>

              <Pressable onPress={() => { setIsRegister(!isRegister); setError(''); }}>
                <ThemedText type="sm" webColor={WebColor.slate500} style={styles.switchText}>
                  {isRegister ? 'Already have an account? Log in' : "Don't have an account? Register"}
                </ThemedText>
              </Pressable>
            </View>

            <ThemedText type="sm" webColor={WebColor.slate500} style={styles.hint}>
              Default: soldier / soldier123
            </ThemedText>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 1, justifyContent: 'center' },
  container: { alignItems: 'center', padding: Spacing.four, gap: Spacing.two },
  card: {
    alignSelf: 'stretch',
    backgroundColor: WebColor.slate900,
    borderWidth: 1,
    borderColor: WebColor.slate800,
    borderRadius: 12,
    padding: 16,
    gap: Spacing.three,
  },
  sectionTitle: { textAlign: 'center' },
  errorBox: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two, backgroundColor: 'rgba(239,68,68,0.1)', padding: Spacing.two, borderRadius: Spacing.one },
  input: {
    borderWidth: 1,
    borderRadius: Spacing.two,
    padding: Spacing.three,
    fontSize: 16,
    fontWeight: '500',
  },
  button: {
    backgroundColor: WebColor.emerald500,
    paddingVertical: Spacing.three,
    borderRadius: Spacing.two,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.two,
  },
  buttonText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  switchText: { textAlign: 'center', marginTop: Spacing.one },
  hint: { textAlign: 'center', marginTop: Spacing.four, opacity: 0.5 },
});
