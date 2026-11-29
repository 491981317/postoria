import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, Platform, StyleSheet, Text, View, type ViewStyle } from 'react-native';

import { AuthProvider, useAuth } from '@/data/AuthContext';
import { CardsProvider } from '@/data/CardsContext';
import { S } from '@/lib/strings';
import { isSupabaseConfigured } from '@/lib/supabase';
import { C, T, shadow } from '@/theme';

export default function RootLayout() {
  return (
    <AuthProvider>
      <WebFrame>
        <Root />
      </WebFrame>
    </AuthProvider>
  );
}

/** In a browser, show the app as a phone-width column so it looks the same on desktop. */
function WebFrame({ children }: { children: React.ReactNode }) {
  if (Platform.OS !== 'web') return <>{children}</>;
  return (
    <View style={styles.webOuter}>
      <View style={[styles.webInner, shadow(3)]}>{children}</View>
    </View>
  );
}

function Root() {
  const { session, ready } = useAuth();

  if (!isSupabaseConfigured) {
    return (
      <View style={styles.center}>
        <Text style={T.headline}>{S.config.title}</Text>
        <Text style={[T.callout, { textAlign: 'center' }]}>{S.config.body}</Text>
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
      <StatusBar style={session ? 'dark' : 'light'} />
      <Stack
        screenOptions={{
          headerBackButtonDisplayMode: 'minimal',
          headerTintColor: C.tint,
          headerTitleStyle: { color: C.text },
          headerShadowVisible: false,
          headerStyle: { backgroundColor: C.bg },
          contentStyle: { backgroundColor: C.bg },
        }}
      >
        <Stack.Protected guard={!!session}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="card/[id]" options={{ title: '' }} />
          <Stack.Screen name="card/edit/[id]" options={{ title: S.editor.editTitle, presentation: 'modal' }} />
          <Stack.Screen name="card/new" options={{ title: S.editor.newTitle, presentation: 'modal' }} />
          <Stack.Screen name="saved/[id]" options={{ title: '' }} />
          <Stack.Screen name="add" options={{ title: S.add.title, presentation: 'modal' }} />
          {/* Opened from a scanned QR code / shared link (https://<domain>/c/<id>). */}
          <Stack.Screen name="c/[id]" options={{ title: '' }} />
        </Stack.Protected>
        <Stack.Protected guard={!session}>
          <Stack.Screen name="sign-in" options={{ headerShown: false }} />
        </Stack.Protected>
      </Stack>
    </CardsProvider>
  );
}

const styles = StyleSheet.create({
  webOuter: { flex: 1, alignItems: 'center', backgroundColor: '#CBD5E1' },
  webInner: { flex: 1, width: '100%', maxWidth: 480, backgroundColor: C.bg, overflow: 'hidden' } as ViewStyle,
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 12, backgroundColor: C.bg },
});
