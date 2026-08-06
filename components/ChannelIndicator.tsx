import React from 'react';
import { View } from 'react-native';

import { channelColor } from '../theme/semanticColors';
import { useTheme } from '../theme/ThemeProvider';
import type { Channel } from '../types/contact';

interface Props {
  channel: Channel;
}

/** Acquisition-channel dot, 8dp. Always paired with adjacent text (never the sole carrier of the channel's meaning). */
export function ChannelIndicator({ channel }: Props) {
  const { tokens } = useTheme();
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no"
      style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: channelColor(tokens, channel) }}
    />
  );
}
