import React from 'react';
import { StyleSheet, Text } from 'react-native';

import { stageColor } from '../theme/semanticColors';
import { useTheme } from '../theme/ThemeProvider';
import type { Stage } from '../types/contact';

export type StagePillSize = 'sm' | 'md' | 'lg';

interface Props {
  stage: Stage;
  size?: StagePillSize;
}

const SIZE_STYLE: Record<StagePillSize, { paddingHorizontal: number; paddingVertical: number; fontSize: number }> = {
  sm: { paddingHorizontal: 8, paddingVertical: 3, fontSize: 10 },
  md: { paddingHorizontal: 10, paddingVertical: 4, fontSize: 11 },
  lg: { paddingHorizontal: 10, paddingVertical: 5, fontSize: 11 },
};

/** Pipeline stage badge. Text-only (no fill) — color alone never carries meaning since the stage name is always the label. */
export function StagePill({ stage, size = 'md' }: Props) {
  const { tokens } = useTheme();
  const sizing = SIZE_STYLE[size];

  return (
    <Text
      accessibilityLabel={`Stage: ${stage}`}
      style={[
        styles.text,
        { color: stageColor(tokens, stage), fontSize: sizing.fontSize, paddingHorizontal: sizing.paddingHorizontal, paddingVertical: sizing.paddingVertical },
      ]}
    >
      {stage}
    </Text>
  );
}

const styles = StyleSheet.create({
  text: {
    fontWeight: '600',
    borderRadius: 999,
  },
});
