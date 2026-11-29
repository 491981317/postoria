import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { CardsProvider } from '@/data/CardsContext';

export default function RootLayout() {
  return (
    <CardsProvider>
      <StatusBar style="auto" />
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="card/[id]" options={{ title: '名片详情' }} />
        <Stack.Screen name="card/edit/[id]" options={{ title: '编辑名片', presentation: 'modal' }} />
      </Stack>
    </CardsProvider>
  );
}
