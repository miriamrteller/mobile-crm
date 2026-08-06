import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '../theme/ThemeProvider';

interface Option<T extends string> {
  key: T;
  label: string;
}

interface Props<T extends string> {
  label: string;
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
}

export function SegmentedSwitcher<T extends string>({ label, options, value, onChange }: Props<T>) {
  const { tokens } = useTheme();

  return (
    <View style={styles.container}>
      <Text style={[styles.label, { color: tokens.onSurfaceVariant }]}>{label}</Text>
      <View accessibilityRole="radiogroup" style={styles.row}>
        {options.map((option) => {
          const selected = option.key === value;
          return (
            <Pressable
              key={option.key}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              accessibilityLabel={option.label}
              onPress={() => onChange(option.key)}
              hitSlop={8}
              style={[
                styles.chip,
                { borderColor: tokens.outlineVariant, backgroundColor: selected ? tokens.primary : tokens.surfaceContainerLowest },
              ]}
            >
              <Text style={[styles.chipLabel, { color: selected ? tokens.onPrimary : tokens.onSurface }]}>{option.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingBottom: 6,
    gap: 4,
  },
  label: {
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  chip: {
    height: 26,
    paddingHorizontal: 10,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipLabel: {
    fontSize: 11,
    fontWeight: '600',
  },
});
