import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import { useTheme } from '../theme/ThemeProvider';

interface Props {
  label: string;
  selected: boolean;
  onPress: () => void;
}

/** Filter/selection chip. Selected = primary fill; Unselected = container-lowest + outline-variant stroke. 48dp touch target. */
export function FilterChip({ label, selected, onPress }: Props) {
  const { tokens } = useTheme();

  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityLabel={label}
      accessibilityState={{ checked: selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        selected
          ? { backgroundColor: tokens.primary }
          : { backgroundColor: tokens.surfaceContainerLowest, borderWidth: 1, borderColor: tokens.outlineVariant },
        pressed && { opacity: 0.85 },
      ]}
    >
      <Text style={[styles.label, { color: selected ? tokens.onPrimary : tokens.onSurface }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: 48,
    paddingHorizontal: 14,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: 12,
    fontWeight: '500',
  },
});
