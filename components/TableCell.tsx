import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '../theme/ThemeProvider';
import type { Channel, Stage } from '../types/contact';
import { ChannelIndicator } from './ChannelIndicator';
import { StagePill } from './StagePill';
import { TagPill, type TagPillTone } from './TagPill';

export type TableCellType = 'header' | 'text' | 'pill' | 'dotText' | 'name' | 'pillCaption' | 'action';

interface Props {
  type: TableCellType;
  width: number;
  label?: string;
  sub?: string;
  stage?: Stage;
  channel?: Channel;
  tagLabel?: string;
  tagTone?: TagPillTone;
  caption?: string;
  showCaption?: boolean;
  /** Alternating row fill for the data rows (Text/Pill/DotText/Name/PillCaption/Action). */
  zebra?: boolean;
  onPress?: () => void;
  accessibilityLabel?: string;
  /** Header cells only: current sort direction for this column, shown as an arrow + announced. */
  sortDirection?: 'asc' | 'desc' | null;
}

/** Table cell. Header 40dp / data 52dp. Column width set per-instance. Pill embeds StagePill; DotText embeds ChannelIndicator; Name is the 2-line frozen-column cell. */
export function TableCell({ type, width, label, sub, stage, channel, tagLabel, tagTone = 'success', caption, showCaption = true, zebra, onPress, accessibilityLabel, sortDirection }: Props) {
  const { tokens } = useTheme();
  const isHeader = type === 'header';
  const height = isHeader ? 40 : 52;
  const background = isHeader
    ? tokens.surfaceContainerHigh
    : zebra
      ? tokens.surfaceContainerLow
      : tokens.surfaceContainerLowest;
  const Container = onPress ? Pressable : View;

  return (
    <Container
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={onPress ? accessibilityLabel : undefined}
      onPress={onPress}
      style={[styles.cell, { width, height, backgroundColor: background }, type === 'action' && styles.centered, type === 'name' && styles.stacked, type === 'pillCaption' && styles.stacked]}
    >
      {type === 'header' && (
        <Text style={[styles.headerText, { color: tokens.onSurface }]} numberOfLines={1}>
          {label}
          {sortDirection ? <Text style={{ color: tokens.primary }}>{sortDirection === 'asc' ? ' ▲' : ' ▼'}</Text> : null}
        </Text>
      )}
      {type === 'text' && (
        <Text style={[styles.text, { color: tokens.onSurface }]} numberOfLines={1}>
          {label}
        </Text>
      )}
      {type === 'pill' && stage && <StagePill stage={stage} size="md" />}
      {type === 'dotText' && channel && (
        <View style={styles.dotTextRow}>
          <ChannelIndicator channel={channel} />
          <Text style={[styles.text, { color: tokens.onSurface }]} numberOfLines={1}>
            {label}
          </Text>
        </View>
      )}
      {type === 'name' && (
        <>
          <Text style={[styles.nameText, { color: tokens.onSurface }]} numberOfLines={1}>
            {label}
          </Text>
          <Text style={[styles.subText, { color: tokens.onSurfaceVariant }]} numberOfLines={1}>
            {sub}
          </Text>
        </>
      )}
      {type === 'pillCaption' && (
        <>
          {tagLabel && <TagPill label={tagLabel} tone={tagTone} size="md" />}
          {showCaption && caption && (
            <Text style={[styles.captionText, { color: tokens.onSurfaceVariant }]} numberOfLines={1}>
              {caption}
            </Text>
          )}
        </>
      )}
      {type === 'action' && (
        <Text accessibilityElementsHidden style={[styles.actionChevron, { color: tokens.onSurfaceMuted }]}>
          {'›'}
        </Text>
      )}
    </Container>
  );
}

const styles = StyleSheet.create({
  cell: {
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  centered: {
    alignItems: 'center',
  },
  stacked: {
    justifyContent: 'center',
    gap: 3,
  },
  dotTextRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  headerText: {
    fontSize: 12,
    fontWeight: '600',
  },
  text: {
    fontSize: 12,
    fontWeight: '500',
  },
  nameText: {
    fontSize: 12,
    fontWeight: '600',
  },
  subText: {
    fontSize: 11,
    fontWeight: '400',
  },
  captionText: {
    fontSize: 10,
    fontWeight: '400',
  },
  actionChevron: {
    fontSize: 16,
    fontWeight: '600',
  },
});
