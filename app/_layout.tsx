import { DarkTheme, DefaultTheme, Stack, ThemeProvider as NavigationThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { Platform, StyleSheet, View } from 'react-native';

import { IS_PHONE_FRAME, PHONE_FRAME_MAX_WIDTH } from '../theme/layout';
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
      <View style={[styles.gutter, { backgroundColor: IS_PHONE_FRAME ? tokens.surfaceDim : tokens.surfaceContainerLowest }]}>
        <View style={[styles.appColumn, IS_PHONE_FRAME && [styles.phoneFrame, { borderColor: tokens.outlineVariant }], { backgroundColor: tokens.surfaceContainerLowest }]}>
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: tokens.surfaceContainerLowest },
            }}
          />
        </View>
      </View>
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

// Layout mode is a build-time switch (see theme/layout.ts): the portfolio
// demo pins to a centered phone-width frame; product builds are responsive.
const styles = StyleSheet.create({
  gutter: {
    flex: 1,
    alignItems: 'center',
  },
  appColumn: {
    flex: 1,
    width: '100%',
  },
  phoneFrame: {
    ...Platform.select({
      web: {
        maxWidth: PHONE_FRAME_MAX_WIDTH,
        borderLeftWidth: StyleSheet.hairlineWidth,
        borderRightWidth: StyleSheet.hairlineWidth,
      },
      default: {},
    }),
  },
});
