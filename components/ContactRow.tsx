import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { formatDate, formatDealValue, formatShortDate } from '../lib/formatters';
import { useCurrency } from '../store/currencyStore';
import { useTheme } from '../theme/ThemeProvider';
import type { Contact } from '../types/contact';
import { Button } from './Button';
import { ChannelIndicator } from './ChannelIndicator';
import { StagePill } from './StagePill';
import { TagPill } from './TagPill';

interface Props {
  contact: Contact;
  expanded: boolean;
  onToggleExpand: () => void;
  onCall?: (contact: Contact) => void;
  onEmail?: (contact: Contact) => void;
  onLogActivity?: (contact: Contact) => void;
}

const DETAIL_ROWS = (contact: Contact, currency: string): { label: string; value: string }[] => [
  { label: 'Email', value: contact.email ?? '—' },
  { label: 'Phone', value: contact.phone ?? '—' },
  { label: 'Last contacted', value: formatDate(contact.lastContactedAt) },
  { label: 'Last communication', value: contact.lastCommunicationNote ?? '—' },
  { label: 'Next follow-up', value: formatDate(contact.nextFollowUpAt) },
  { label: 'Previous client', value: contact.previousClient ? 'Yes' : 'No' },
  { label: 'Deal value', value: formatDealValue(contact.dealValue, currency) },
  { label: 'Last purchase', value: contact.lastProductPurchased ?? '—' },
  { label: 'Last inquiry', value: contact.lastProductInquired ?? '—' },
  { label: 'Owner', value: contact.owner },
  { label: 'Marketing consent', value: contact.marketingConsent ? 'Opted in' : 'Not opted in' },
];

/** Dense contact list row. Default/Pressed are flat rows; Expanded nests Header + Detail (key-value rows + quick actions). */
export function ContactRow({ contact, expanded, onToggleExpand, onCall, onEmail, onLogActivity }: Props) {
  const { tokens } = useTheme();
  const hasFollowUp = !!contact.nextFollowUpAt;

  const currency = useCurrency();
  const a11yLabel = `${contact.name}, ${contact.stage} stage${contact.dealValue != null ? `, ${formatDealValue(contact.dealValue, currency)}` : ''}`;

  return (
    <View style={{ backgroundColor: tokens.surfaceContainerLowest }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={a11yLabel}
        accessibilityHint={expanded ? 'Double tap to collapse' : 'Double tap to expand contact details'}
        accessibilityState={{ expanded }}
        onPress={onToggleExpand}
        style={({ pressed }) => [styles.header, pressed && !expanded && { backgroundColor: tokens.primaryContainer }]}
      >
        <View style={styles.leading}>
          <ChannelIndicator channel={contact.channel} />
        </View>

        <View style={styles.middle}>
          <View style={styles.nameRow}>
            <Text style={[styles.name, { color: tokens.onSurface }]} numberOfLines={1}>
              {contact.name}
            </Text>
            {contact.previousClient && <TagPill label="client" tone="success" size="sm" />}
          </View>
          <Text style={[styles.note, { color: tokens.onSurfaceVariant }]} numberOfLines={1}>
            {contact.note ?? ' '}
          </Text>
          <View style={styles.metaRow}>
            <Text style={[styles.metaText, { color: tokens.onSurfaceMuted }]} numberOfLines={1}>
              {contact.company ?? 'No company'} · {contact.channel}
              {hasFollowUp ? ' · ' : ''}
            </Text>
            {hasFollowUp && (
              <Text style={[styles.followUp, { color: tokens.error }]} numberOfLines={1}>
                {'↻'} {formatShortDate(contact.nextFollowUpAt)}
              </Text>
            )}
          </View>
        </View>

        <View style={styles.trailing}>
          <StagePill stage={contact.stage} size="sm" />
          <Text style={[styles.deal, { color: tokens.onSurface }]}>{formatDealValue(contact.dealValue, currency)}</Text>
        </View>
      </Pressable>

      {expanded && (
        <View style={styles.detail}>
          <View style={[styles.detailCard, { borderColor: tokens.outlineVariant }]}>
            {DETAIL_ROWS(contact, currency).map((row, i, arr) => (
              <View key={row.label}>
                <View style={styles.detailRow}>
                  <Text style={[styles.detailLabel, { color: tokens.onSurfaceVariant }]}>{row.label}</Text>
                  <Text style={[styles.detailValue, { color: tokens.onSurface }]} numberOfLines={1}>
                    {row.value}
                  </Text>
                </View>
                {i < arr.length - 1 && <View style={[styles.divider, { backgroundColor: tokens.outlineVariant }]} />}
              </View>
            ))}
          </View>
          <View style={styles.actions}>
            <Button label="Call" variant="secondary" onPress={() => onCall?.(contact)} disabled={!contact.phone} />
            <Button label="Email" variant="secondary" onPress={() => onEmail?.(contact)} disabled={!contact.email} />
            <Button label="Log activity" variant="secondary" onPress={() => onLogActivity?.(contact)} />
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    gap: 10,
    minHeight: 48,
    paddingHorizontal: 13,
    paddingVertical: 11,
  },
  leading: {
    paddingTop: 5,
  },
  middle: {
    flex: 1,
    gap: 3,
    minWidth: 0,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  name: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
  },
  note: {
    fontSize: 12,
    fontWeight: '400',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  metaText: {
    fontSize: 11,
  },
  followUp: {
    fontSize: 11,
    fontWeight: '600',
  },
  trailing: {
    alignItems: 'flex-end',
    gap: 5,
  },
  deal: {
    fontSize: 12,
    fontWeight: '600',
  },
  detail: {
    gap: 10,
    paddingHorizontal: 13,
    paddingBottom: 13,
  },
  detailCard: {
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 12,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 9,
    gap: 12,
  },
  detailLabel: {
    fontSize: 12,
  },
  detailValue: {
    fontSize: 12,
    fontWeight: '500',
    flexShrink: 1,
    textAlign: 'right',
  },
  divider: {
    height: StyleSheet.hairlineWidth,
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
  },
});
