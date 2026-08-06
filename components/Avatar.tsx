import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useTheme } from '../theme/ThemeProvider';
import { initials } from '../lib/formatters';

export type AvatarSize = 'sm' | 'md' | 'lg';

interface Props {
  name: string;
  size?: AvatarSize;
}

const DIAMETER: Record<AvatarSize, number> = { sm: 24, md: 34, lg: 46 };
const FONT_SIZE: Record<AvatarSize, number> = { sm: 9, md: 12, lg: 16 };

/** Initials avatar on primary-container. Sizes: sm 24, md 34, lg 46. */
export function Avatar({ name, size = 'sm' }: Props) {
  const { tokens } = useTheme();
  const diameter = DIAMETER[size];

  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no"
      style={[
        styles.circle,
        { width: diameter, height: diameter, borderRadius: diameter / 2, backgroundColor: tokens.primaryContainer },
      ]}
    >
      <Text style={[styles.initials, { fontSize: FONT_SIZE[size], color: tokens.onPrimaryContainer }]}>
        {initials(name)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  circle: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    fontWeight: '600',
  },
});
