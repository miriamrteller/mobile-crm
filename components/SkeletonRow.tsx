import React from 'react';
import { StyleSheet, View } from 'react-native';

import { useTheme } from '../theme/ThemeProvider';

/** Loading placeholder row matching ContactRow geometry. Bars bound to surfaceContainerHighest — adapts to Dark via theme mode. */
export function SkeletonRow() {
  const { tokens } = useTheme();
  const bar = { backgroundColor: tokens.surfaceContainerHighest };

  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.row, { backgroundColor: tokens.surfaceContainerLowest }]}
    >
      <View style={[styles.dot, bar]} />
      <View style={styles.lines}>
        <View style={[styles.line, bar, { width: 120, height: 13, borderRadius: 6 }]} />
        <View style={[styles.line, bar, { width: 180, height: 11, borderRadius: 5 }]} />
        <View style={[styles.line, bar, { width: 140, height: 10, borderRadius: 5 }]} />
      </View>
      <View style={styles.trailing}>
        <View style={[styles.line, bar, { width: 56, height: 18, borderRadius: 999 }]} />
        <View style={[styles.line, bar, { width: 32, height: 11, borderRadius: 5 }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    height: 73,
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 13,
    paddingVertical: 11,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginTop: 5,
  },
  lines: {
    flex: 1,
    gap: 7,
  },
  line: {},
  trailing: {
    alignItems: 'flex-end',
    gap: 8,
  },
});
