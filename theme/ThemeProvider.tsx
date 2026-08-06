import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { Platform, useColorScheme as useNativeColorScheme } from 'react-native';

import { resolveColorScheme } from './resolveColorScheme';
import { theme, type ColorScheme, type ThemeTokens } from './tokens';

interface ThemeContextValue {
  colorScheme: ColorScheme;
  tokens: ThemeTokens;
  /** null = follow system, otherwise a manual override. */
  override: ColorScheme | null;
  setOverride: (scheme: ColorScheme | null) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

// On web we read prefers-color-scheme ourselves: react-native-web's
// useColorScheme comes back frozen at 'light' in the static (SSR) export and
// never fires on scheme changes. Starts null (= light) during SSR and first
// hydration paint, then syncs in an effect — hydration-safe at the cost of a
// one-frame flash for dark-mode visitors.
function useWebColorScheme(): 'light' | 'dark' | null {
  const [scheme, setScheme] = useState<'light' | 'dark' | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const query = window.matchMedia('(prefers-color-scheme: dark)');
    const sync = () => setScheme(query.matches ? 'dark' : 'light');
    sync();
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);

  return scheme;
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const nativeScheme = useNativeColorScheme();
  const webScheme = useWebColorScheme();
  const systemScheme = Platform.OS === 'web' ? webScheme : nativeScheme;
  const [override, setOverride] = useState<ColorScheme | null>(null);

  const colorScheme = resolveColorScheme(systemScheme, override);

  // Keep the page chrome in step with the app on web: without this the
  // html/body background stays white, which shows as light bands around a
  // dark app (overscroll, scrollbar gutter, address-bar area). color-scheme
  // also switches native scrollbars/form controls to the right palette.
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    const bg = theme[colorScheme].surfaceContainerLowest;
    document.documentElement.style.backgroundColor = bg;
    document.body.style.backgroundColor = bg;
    document.documentElement.style.colorScheme = colorScheme;
  }, [colorScheme]);

  const value = useMemo<ThemeContextValue>(
    () => ({ colorScheme, tokens: theme[colorScheme], override, setOverride }),
    [colorScheme, override]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within a ThemeProvider');
  return ctx;
}
