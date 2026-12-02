import { Stack } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Button, StyleSheet, Text, View } from 'react-native';
import { colors } from '../constants/theme';
import { hydrateTransactions } from '../store/transactionStore';

export default function RootLayout() {
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    hydrateTransactions().then(
      () => { if (active) setStatus('ready'); },
      () => { if (active) setStatus('error'); },
    );
    return () => { active = false; };
  }, [attempt]);

  if (status !== 'ready') return (
    <View style={styles.center}>
      {status === 'loading' ? <ActivityIndicator color={colors.primary} /> : <>
        <Text style={styles.text}>Could not load local data.</Text>
        <Button title="Retry" onPress={() => { setStatus('loading'); setAttempt((value) => value + 1); }} />
      </>}
    </View>
  );

  return (
    <Stack screenOptions={{ headerStyle: { backgroundColor: colors.surface }, headerTintColor: colors.text, contentStyle: { backgroundColor: colors.background } }}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="add-transaction" options={{ title: 'Add transaction' }} />
      <Stack.Screen name="transaction/[id]" options={{ title: 'Transaction details' }} />
    </Stack>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 16, backgroundColor: colors.background },
  text: { color: colors.text },
});
