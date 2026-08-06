import { Tabs } from 'expo-router';
import React from 'react';

import { useTheme } from '../../theme/ThemeProvider';

export default function TabsLayout() {
  const { tokens } = useTheme();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: tokens.primary,
        tabBarInactiveTintColor: tokens.onSurfaceMuted,
        tabBarStyle: {
          backgroundColor: tokens.surfaceContainerLow,
          borderTopColor: tokens.outlineVariant,
        },
        tabBarLabelStyle: { fontSize: 12, fontWeight: '600' },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: 'Contacts', tabBarAccessibilityLabel: 'Contacts list' }}
      />
      <Tabs.Screen
        name="table"
        options={{ title: 'Table', tabBarAccessibilityLabel: 'Contacts table' }}
      />
      <Tabs.Screen
        name="directory"
        options={{ title: 'A–Z', tabBarAccessibilityLabel: 'A to Z directory' }}
      />
    </Tabs>
  );
}
