import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { formatDate, formatDealValue } from '../lib/formatters';
import { useCurrency } from '../store/currencyStore';
import { useTheme } from '../theme/ThemeProvider';
import type { Contact } from '../types/contact';
import { Avatar } from './Avatar';
import { Button } from './Button';
import { FocusScope } from './FocusScope';
import { Sheet } from './Sheet';
import { StagePill } from './StagePill';
import { TagPill } from './TagPill';

interface Props {
  contact: Contact | null;
  onClose: () => void;
}

const ROWS = (contact: Contact, currency: string): { label: string; value: string }[] => [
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
  { label: 'Source', value: contact.channel },
];

/** Detail sheet: Avatar lg, key-value table, Log activity / Send follow-up actions. */
export function ContactDetailSheet({ contact, onClose }: Props) {
  const { tokens } = useTheme();
  const currency = useCurrency();

  return (
    <Modal visible={!!contact} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable
        accessibilityLabel="Close contact details"
        accessibilityRole="button"
        style={[styles.backdrop, { backgroundColor: tokens.scrim, opacity: 0.4 }]}
        onPress={onClose}
      />
      {contact && (
        <FocusScope onEscape={onClose}>
        <Sheet variant="detail">
          <View style={styles.header}>
            <Avatar name={contact.name} size="lg" />
            <View style={styles.headerText}>
              <Text style={[styles.name, { color: tokens.onSurface }]} numberOfLines={1}>
                {contact.name}
              </Text>
              <Text style={[styles.subtitle, { color: tokens.onSurfaceVariant }]} numberOfLines={1}>
                {[contact.title, contact.company].filter(Boolean).join(' · ') || 'No company on file'}
              </Text>
            </View>
          </View>

          <View style={styles.tagRow}>
            <StagePill stage={contact.stage} size="lg" />
            {contact.previousClient && <TagPill label="Previous client" tone="success" size="lg" />}
            {contact.marketingConsent && <TagPill label="Opted in" tone="success" size="lg" />}
          </View>

          {contact.note && (
            <View style={[styles.noteRow, { backgroundColor: tokens.surfaceContainerHigh }]}>
              <View style={[styles.noteBar, { backgroundColor: tokens.primary }]} />
              <Text style={[styles.noteText, { color: tokens.onSurface }]}>{contact.note}</Text>
            </View>
          )}

          <View style={[styles.detailCard, { borderColor: tokens.outlineVariant }]}>
            {ROWS(contact, currency).map((row, i, arr) => (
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
            <Button label="Log activity" variant="secondary" />
            <Button label="Send follow-up" variant="primary" />
          </View>
        </Sheet>
        </FocusScope>
      )}
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerText: {
    flex: 1,
    gap: 3,
  },
  name: {
    fontSize: 22,
    fontWeight: '700',
  },
  subtitle: {
    fontSize: 12,
  },
  tagRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  noteRow: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 11,
    borderRadius: 8,
  },
  noteBar: {
    width: 3,
    borderRadius: 2,
  },
  noteText: {
    flex: 1,
    fontSize: 12,
  },
  detailCard: {
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 12,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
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
    gap: 10,
  },
});
