import React, { useMemo, useRef, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { ContactDetailSheet } from '../../components/ContactDetailSheet';
import { FiltersSheet } from '../../components/FiltersSheet';
import { ListStatus } from '../../components/ListStatus';
import { PreviewStateMenu, type PreviewState } from '../../components/PreviewStateMenu';
import { ScreenHeader } from '../../components/ScreenHeader';
import { SkeletonRow } from '../../components/SkeletonRow';
import { TableCell } from '../../components/TableCell';
import { useContacts } from '../../hooks/useContacts';
import { countActiveFilters } from '../../lib/filterContacts';
import { formatDate, formatDealValue } from '../../lib/formatters';
import { useFilterStore } from '../../store/filterStore';
import { useTheme } from '../../theme/ThemeProvider';
import type { Contact } from '../../types/contact';

const NAME_WIDTH = 150;

interface Column {
  key: string;
  width: number;
  header: string;
}

const COLUMNS: Column[] = [
  { key: 'company', width: 130, header: 'Company' },
  { key: 'stage', width: 105, header: 'Stage' },
  { key: 'channel', width: 115, header: 'Channel' },
  { key: 'dealValue', width: 90, header: 'Deal value' },
  { key: 'lastContacted', width: 110, header: 'Last contacted' },
  { key: 'lastCommNote', width: 200, header: 'Last communication' },
  { key: 'nextFollowUp', width: 110, header: 'Next follow-up' },
  { key: 'productPurchased', width: 140, header: 'Product purchased' },
  { key: 'productInquired', width: 140, header: 'Product inquired' },
  { key: 'previousClient', width: 110, header: 'Previous client' },
  { key: 'marketingConsent', width: 130, header: 'Consent' },
  { key: 'owner', width: 100, header: 'Owner' },
  { key: 'note', width: 220, header: 'Note' },
  { key: 'action', width: 44, header: '' },
];

function renderDataCell(column: Column, contact: Contact, zebra: boolean) {
  switch (column.key) {
    case 'company':
      return <TableCell key={column.key} type="text" width={column.width} label={contact.company ?? '—'} zebra={zebra} />;
    case 'stage':
      return <TableCell key={column.key} type="pill" width={column.width} stage={contact.stage} zebra={zebra} />;
    case 'channel':
      return <TableCell key={column.key} type="dotText" width={column.width} channel={contact.channel} label={contact.channel} zebra={zebra} />;
    case 'dealValue':
      return <TableCell key={column.key} type="text" width={column.width} label={formatDealValue(contact.dealValueUsd)} zebra={zebra} />;
    case 'lastContacted':
      return <TableCell key={column.key} type="text" width={column.width} label={formatDate(contact.lastContactedAt)} zebra={zebra} />;
    case 'lastCommNote':
      return <TableCell key={column.key} type="text" width={column.width} label={contact.lastCommunicationNote ?? '—'} zebra={zebra} />;
    case 'nextFollowUp':
      return <TableCell key={column.key} type="text" width={column.width} label={formatDate(contact.nextFollowUpAt)} zebra={zebra} />;
    case 'productPurchased':
      return <TableCell key={column.key} type="text" width={column.width} label={contact.lastProductPurchased ?? '—'} zebra={zebra} />;
    case 'productInquired':
      return <TableCell key={column.key} type="text" width={column.width} label={contact.lastProductInquired ?? '—'} zebra={zebra} />;
    case 'previousClient':
      return (
        <TableCell
          key={column.key}
          type="pillCaption"
          width={column.width}
          tagLabel={contact.previousClient ? 'Yes' : 'No'}
          tagTone={contact.previousClient ? 'success' : 'neutral'}
          showCaption={false}
          zebra={zebra}
        />
      );
    case 'marketingConsent':
      return (
        <TableCell
          key={column.key}
          type="pillCaption"
          width={column.width}
          tagLabel={contact.marketingConsent ? 'Opted in' : 'Not opted in'}
          tagTone={contact.marketingConsent ? 'success' : 'neutral'}
          showCaption={false}
          zebra={zebra}
        />
      );
    case 'owner':
      return <TableCell key={column.key} type="text" width={column.width} label={contact.owner} zebra={zebra} />;
    case 'note':
      return <TableCell key={column.key} type="text" width={column.width} label={contact.note ?? '—'} zebra={zebra} />;
    case 'action':
    default:
      return <TableCell key={column.key} type="action" width={column.width} zebra={zebra} />;
  }
}

export default function ContactsTableScreen() {
  const { tokens, colorScheme } = useTheme();
  const [preview, setPreview] = useState<PreviewState>('auto');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [detailContact, setDetailContact] = useState<Contact | null>(null);
  const { filters, reset } = useFilterStore();
  const { status, allContacts, contacts, retry } = useContacts(preview === 'error');

  const effectiveStatus = preview === 'loading' ? 'loading' : preview === 'error' ? 'error' : preview === 'empty' ? 'ready' : status;
  const effectiveContacts = preview === 'empty' ? [] : contacts;
  const effectiveTotal = preview === 'empty' ? 0 : allContacts.length;
  const hasActiveFilters = countActiveFilters(filters) > 0;

  const headerHScrollRef = useRef<ScrollView>(null);
  const bodyWidth = useMemo(() => COLUMNS.reduce((sum, c) => sum + c.width, 0), []);
  // Elevation cue on the frozen column once the body pane is scrolled. Shadows
  // barely register on dark surfaces, so dark mode pairs a stronger black
  // shadow with a hairline light edge instead of a "light shadow" (which would
  // read as a glow, not depth). The 1px edge is always reserved so toggling it
  // never shifts layout.
  const [frozenElevated, setFrozenElevated] = useState(false);
  const isDark = colorScheme === 'dark';
  const frozenStyle = [
    styles.frozenCol,
    { borderRightWidth: 1, borderRightColor: frozenElevated && isDark ? tokens.outlineVariant : 'transparent' },
    frozenElevated &&
      Platform.select({
        web: { boxShadow: isDark ? '6px 0 16px -2px rgba(0,0,0,0.7)' : '6px 0 12px -2px rgba(15,18,41,0.25)' },
        default: {
          shadowColor: isDark ? '#000000' : '#0f1229',
          shadowOffset: { width: 3, height: 0 },
          shadowOpacity: isDark ? 0.5 : 0.22,
          shadowRadius: isDark ? 8 : 6,
          elevation: 8,
        },
      }),
  ];

  return (
    <View style={[styles.container, { backgroundColor: tokens.surfaceContainerLowest }]}>
      <ScreenHeader
        title="Contacts Table"
        totalCount={effectiveTotal}
        shownCount={effectiveContacts.length}
        filters={filters}
        onOpenFilters={() => setFiltersOpen(true)}
        rightExtra={<PreviewStateMenu value={preview} onChange={setPreview} />}
      />

      {effectiveStatus === 'loading' && (
        <View>
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonRow key={i} />
          ))}
        </View>
      )}

      {effectiveStatus === 'error' && (
        <ListStatus title="Couldn't load the table" message="Something went wrong reaching the server." actionLabel="Retry" onAction={retry} />
      )}

      {effectiveStatus === 'ready' && effectiveTotal === 0 && (
        <ListStatus title="No contacts yet" message="Contacts you add will show up here." />
      )}

      {effectiveStatus === 'ready' && effectiveTotal > 0 && effectiveContacts.length === 0 && (
        <ListStatus
          title="No contacts match your filters"
          message="Try removing a filter to see more results."
          actionLabel={hasActiveFilters ? 'Clear filters' : undefined}
          onAction={hasActiveFilters ? reset : undefined}
        />
      )}

      {effectiveStatus === 'ready' && effectiveContacts.length > 0 && (
        <View style={styles.grid}>
          <View style={styles.headerRow}>
            <View style={frozenStyle}>
              <TableCell type="header" width={NAME_WIDTH} label="Name" />
            </View>
            <ScrollView ref={headerHScrollRef} style={styles.headerHScroll} horizontal scrollEnabled={false} showsHorizontalScrollIndicator={false}>
              <View style={[styles.row, { width: bodyWidth }]}>
                {COLUMNS.map((c) => (
                  <TableCell key={c.key} type="header" width={c.width} label={c.header} />
                ))}
              </View>
            </ScrollView>
          </View>

          <ScrollView style={styles.bodyVertical}>
            <View style={styles.bodyRowGroup}>
              <View style={frozenStyle}>
                {effectiveContacts.map((contact, i) => (
                  <TableCell
                    key={contact.id}
                    type="name"
                    width={NAME_WIDTH}
                    label={contact.name}
                    sub={contact.company ?? undefined}
                    zebra={i % 2 === 1}
                    onPress={() => setDetailContact(contact)}
                    accessibilityLabel={`Open details for ${contact.name}`}
                  />
                ))}
              </View>
              <ScrollView
                style={styles.bodyHScroll}
                horizontal
                showsHorizontalScrollIndicator
                scrollEventThrottle={16}
                onScroll={(e) => {
                  const x = e.nativeEvent.contentOffset.x;
                  headerHScrollRef.current?.scrollTo({ x, animated: false });
                  setFrozenElevated(x > 0);
                }}
              >
                <View style={{ width: bodyWidth }}>
                  {effectiveContacts.map((contact, i) => (
                    <Pressable
                      key={contact.id}
                      style={styles.row}
                      accessibilityRole="button"
                      accessibilityLabel={`Open details for ${contact.name}`}
                      onPress={() => setDetailContact(contact)}
                    >
                      {COLUMNS.map((column) => renderDataCell(column, contact, i % 2 === 1))}
                    </Pressable>
                  ))}
                </View>
              </ScrollView>
            </View>
          </ScrollView>
        </View>
      )}

      <FiltersSheet visible={filtersOpen} onClose={() => setFiltersOpen(false)} allContacts={allContacts} />
      <ContactDetailSheet contact={detailContact} onClose={() => setDetailContact(null)} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    overflow: 'hidden',
  },
  grid: {
    flex: 1,
    overflow: 'hidden',
  },
  headerRow: {
    flexDirection: 'row',
  },
  headerHScroll: {
    flex: 1,
  },
  frozenCol: {
    zIndex: 1,
  },
  row: {
    flexDirection: 'row',
  },
  bodyVertical: {
    flex: 1,
  },
  bodyRowGroup: {
    flexDirection: 'row',
  },
  bodyHScroll: {
    flex: 1,
  },
});
