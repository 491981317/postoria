import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { AuthProvider, useAuth } from '@/data/AuthContext';
import { CardsProvider } from '@/data/CardsContext';
import { S } from '@/lib/strings';
import { isSupabaseConfigured } from '@/lib/supabase';

export default function RootLayout() {
  return (
    <AuthProvider>
      <StatusBar style="auto" />
      <Root />
    </AuthProvider>
  );
}

function Root() {
  const { session, ready } = useAuth();

  if (!isSupabaseConfigured) {
    return (
      <View style={styles.center}>
        <Text style={styles.title}>{S.config.title}</Text>
        <Text style={styles.body}>{S.config.body}</Text>
      </View>
    );
  }

  if (!ready) {
    return (
      <View style={styles.center}>
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <CardsProvider>
      <Stack screenOptions={{ headerBackButtonDisplayMode: 'minimal' }}>
        <Stack.Protected guard={!!session}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="card/[id]" options={{ title: '' }} />
          <Stack.Screen name="card/edit/[id]" options={{ title: S.editor.editTitle, presentation: 'modal' }} />
          <Stack.Screen name="card/new" options={{ title: S.editor.newTitle, presentation: 'modal' }} />
          <Stack.Screen name="saved/[id]" options={{ title: '' }} />
          <Stack.Screen name="add" options={{ title: S.add.title, presentation: 'modal' }} />
        </Stack.Protected>
        <Stack.Protected guard={!session}>
          <Stack.Screen name="sign-in" options={{ headerShown: false }} />
        </Stack.Protected>
      </Stack>
    </CardsProvider>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 12 },
  title: { fontSize: 18, fontWeight: '600' },
  body: { fontSize: 15, color: '#666', textAlign: 'center' },
});
