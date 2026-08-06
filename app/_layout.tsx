import { DarkTheme, DefaultTheme, Stack, ThemeProvider as NavigationThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';

import { ThemeProvider, useTheme } from '../theme/ThemeProvider';

function RootStack() {
  const { colorScheme, tokens } = useTheme();

  // expo-router's navigators resolve their own light/dark via react-native-web's
  // useColorScheme, which is unreliable in the static web export — feed them our
  // token-driven theme explicitly (via expo-router's re-exported theming API;
  // SDK 57 forbids importing @react-navigation/native directly) so no navigator
  // surface falls back to the default light gray.
  const base = colorScheme === 'dark' ? DarkTheme : DefaultTheme;
  const navTheme = {
    ...base,
    colors: {
      ...base.colors,
      primary: tokens.primary,
      background: tokens.surfaceContainerLowest,
      card: tokens.surfaceContainerLow,
      text: tokens.onSurface,
      border: tokens.outlineVariant,
    },
  };

  return (
    <NavigationThemeProvider value={navTheme}>
      <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: tokens.surfaceContainerLowest },
        }}
      />
    </NavigationThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <RootStack />
    </ThemeProvider>
  );
}
