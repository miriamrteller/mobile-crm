import React from 'react';
import { Platform, StyleSheet, View } from 'react-native';

import { PHONE_FRAME_MAX_WIDTH } from '../theme/layout';
import { useTheme } from '../theme/ThemeProvider';

interface Props {
  children: React.ReactNode;
  /** Filter sheets use a looser 16dp rhythm + 30dp bottom pad; Detail sheets use 14dp / 28dp. */
  variant?: 'detail' | 'filter';
}

/** Bottom sheet chrome: rounded top corners, drag handle, elevation. Detail/Filter content is composed by the caller. */
export function Sheet({ children, variant = 'detail' }: Props) {
  const { tokens } = useTheme();
  const isFilter = variant === 'filter';

  return (
    <View
      accessibilityViewIsModal
      style={[
        styles.sheet,
        {
          backgroundColor: tokens.surfaceContainerLowest,
          gap: isFilter ? 16 : 14,
          paddingBottom: isFilter ? 30 : 28,
        },
      ]}
    >
      <View style={styles.handleRow}>
        <View style={[styles.handle, { backgroundColor: tokens.outlineVariant }]} />
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  sheet: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingTop: 12,
    paddingHorizontal: 20,
    ...Platform.select({
      // Modals mount at viewport level, so the sheet constrains itself to the
      // web demo's phone frame rather than spanning a desktop window.
      web: {
        boxShadow: '0px -12px 32px -6px rgba(15,18,41,0.22), 0px -1px 1px 0px rgba(15,18,41,0.14)',
        width: '100%',
        maxWidth: PHONE_FRAME_MAX_WIDTH,
        alignSelf: 'center',
      },
      default: { shadowColor: '#0f1229', shadowOffset: { width: 0, height: -4 }, shadowOpacity: 0.22, shadowRadius: 16, elevation: 12 },
    }),
  },
  handleRow: {
    alignItems: 'center',
    width: '100%',
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
  },
});
