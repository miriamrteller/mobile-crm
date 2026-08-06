import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useTheme } from '../theme/ThemeProvider';

interface Props {
  label: string;
  count: number;
}

/** Section header for grouped lists: label + count. */
export function GroupHeader({ label, count }: Props) {
  const { tokens } = useTheme();

  return (
    <View
      accessibilityRole="header"
      accessibilityLabel={`${label}, ${count} contact${count === 1 ? '' : 's'}`}
      style={[styles.row, { backgroundColor: tokens.surfaceContainerLowest }]}
    >
      <Text style={[styles.label, { color: tokens.onSurfaceVariant }]}>{label}</Text>
      <Text style={[styles.count, { color: tokens.onSurfaceMuted }]}>{count}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    height: 29,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
    paddingTop: 10,
    paddingBottom: 4,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
  },
  count: {
    fontSize: 11,
    fontWeight: '500',
  },
});
