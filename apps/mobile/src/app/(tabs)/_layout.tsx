import { Tabs } from 'expo-router';
import { Text, type ColorValue } from 'react-native';

import { S } from '@/lib/strings';

function TabIcon({ glyph, color }: { glyph: string; color: ColorValue }) {
  return <Text style={{ color, fontSize: 20 }}>{glyph}</Text>;
}

export default function TabsLayout() {
  return (
    <Tabs>
      <Tabs.Screen
        name="index"
        options={{ title: S.tabs.wallet, tabBarIcon: ({ color }) => <TabIcon glyph="▤" color={color} /> }}
      />
      <Tabs.Screen
        name="settings"
        options={{ title: S.tabs.settings, tabBarIcon: ({ color }) => <TabIcon glyph="⚙" color={color} /> }}
      />
    </Tabs>
  );
}
