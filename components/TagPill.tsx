import React from 'react';
import { StyleSheet, Text } from 'react-native';

import { useTheme } from '../theme/ThemeProvider';

export type TagPillSize = 'sm' | 'md' | 'lg';
export type TagPillTone = 'success' | 'neutral';

interface Props {
  label: string;
  tone?: TagPillTone;
  size?: TagPillSize;
}

const SIZE_STYLE: Record<TagPillSize, { paddingHorizontal: number; paddingVertical: number; fontSize: number }> = {
  sm: { paddingHorizontal: 8, paddingVertical: 3, fontSize: 10 },
  md: { paddingHorizontal: 10, paddingVertical: 4, fontSize: 11 },
  lg: { paddingHorizontal: 10, paddingVertical: 5, fontSize: 11 },
};

/** Attribute tag (client, Yes/No, Opted in, Previous client). Success = success-container; Neutral = container-highest. */
export function TagPill({ label, tone = 'success', size = 'md' }: Props) {
  const { tokens } = useTheme();
  const sizing = SIZE_STYLE[size];
  const bg = tone === 'success' ? tokens.successContainer : tokens.surfaceContainerHighest;
  const fg = tone === 'success' ? tokens.success : tokens.onSurfaceVariant;

  return (
    <Text
      style={[
        styles.text,
        {
          backgroundColor: bg,
          color: fg,
          fontSize: sizing.fontSize,
          paddingHorizontal: sizing.paddingHorizontal,
          paddingVertical: sizing.paddingVertical,
        },
      ]}
    >
      {label}
    </Text>
  );
}

const styles = StyleSheet.create({
  text: {
    fontWeight: '600',
    borderRadius: 999,
    overflow: 'hidden',
  },
});
