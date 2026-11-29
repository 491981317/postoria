import { Tabs } from 'expo-router';

import { Icon } from '@/components/Icon';
import { S } from '@/lib/strings';
import { C } from '@/theme';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: C.tint,
        tabBarInactiveTintColor: C.tertiary,
        tabBarStyle: { backgroundColor: C.surface, borderTopColor: C.border },
        sceneStyle: { backgroundColor: C.bg },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: S.tabs.wallet,
          tabBarIcon: ({ color, focused }) => <Icon name={focused ? 'wallet' : 'wallet-outline'} size={24} color={color as string} />,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: S.tabs.settings,
          tabBarIcon: ({ color, focused }) => (
            <Icon name={focused ? 'settings' : 'settings-outline'} size={24} color={color as string} />
          ),
        }}
      />
    </Tabs>
  );
}
