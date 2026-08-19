import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { ColumnManagerSheet } from '../../components/ColumnManagerSheet';
import { ContactDetailSheet } from '../../components/ContactDetailSheet';
import { FiltersSheet } from '../../components/FiltersSheet';
import { ListStatus } from '../../components/ListStatus';
import { PreviewStateMenu, type PreviewState } from '../../components/PreviewStateMenu';
import { ScreenHeader } from '../../components/ScreenHeader';
import { SearchBox } from '../../components/SearchBox';
import { SkeletonRow } from '../../components/SkeletonRow';
import { TableCell } from '../../components/TableCell';
import { useContacts } from '../../hooks/useContacts';
import { useIsDesktop } from '../../hooks/useIsDesktop';
import { resolveColumnWidths, resolveVisibleColumns } from '../../lib/columnPrefs';
import { countActiveFilters } from '../../lib/filterContacts';
import { formatDate, formatDealValue } from '../../lib/formatters';
import { nextSortState, sortContacts, type SortState } from '../../lib/sortContacts';
import { NAME_WIDTH, type TableColumn } from '../../lib/tableColumns';
import { useColumnStore } from '../../store/columnStore';
import { useCurrency } from '../../store/currencyStore';
import { useFilterStore } from '../../store/filterStore';
import { useTheme } from '../../theme/ThemeProvider';
import type { Contact } from '../../types/contact';

function renderDataCell(column: TableColumn, width: number, contact: Contact, zebra: boolean, currency: string) {
  switch (column.key) {
    case 'company':
      return <TableCell key={column.key} type="text" width={width} label={contact.company ?? '—'} zebra={zebra} />;
    case 'stage':
      return <TableCell key={column.key} type="pill" width={width} stage={contact.stage} zebra={zebra} />;
    case 'channel':
      return <TableCell key={column.key} type="dotText" width={width} channel={contact.channel} label={contact.channel} zebra={zebra} />;
    case 'dealValue':
      return <TableCell key={column.key} type="text" width={width} label={formatDealValue(contact.dealValue, currency)} zebra={zebra} />;
    case 'lastContacted':
      return <TableCell key={column.key} type="text" width={width} label={formatDate(contact.lastContactedAt)} zebra={zebra} />;
    case 'lastCommNote':
      return <TableCell key={column.key} type="text" width={width} label={contact.lastCommunicationNote ?? '—'} zebra={zebra} />;
    case 'nextFollowUp':
      return <TableCell key={column.key} type="text" width={width} label={formatDate(contact.nextFollowUpAt)} zebra={zebra} />;
    case 'productPurchased':
      return <TableCell key={column.key} type="text" width={width} label={contact.lastProductPurchased ?? '—'} zebra={zebra} />;
    case 'productInquired':
      return <TableCell key={column.key} type="text" width={width} label={contact.lastProductInquired ?? '—'} zebra={zebra} />;
    case 'previousClient':
      return (
        <TableCell
          key={column.key}
          type="pillCaption"
          width={width}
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
          width={width}
          tagLabel={contact.marketingConsent ? 'Opted in' : 'Not opted in'}
          tagTone={contact.marketingConsent ? 'success' : 'neutral'}
          showCaption={false}
          zebra={zebra}
        />
      );
    case 'owner':
      return <TableCell key={column.key} type="text" width={width} label={contact.owner} zebra={zebra} />;
    case 'note':
      return <TableCell key={column.key} type="text" width={width} label={contact.note ?? '—'} zebra={zebra} />;
    case 'action':
    default:
      return <TableCell key={column.key} type="action" width={width} zebra={zebra} />;
  }
}

export default function ContactsTableScreen() {
  const { tokens, colorScheme } = useTheme();
  const [preview, setPreview] = useState<PreviewState>('auto');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [columnsOpen, setColumnsOpen] = useState(false);
  const [detailContact, setDetailContact] = useState<Contact | null>(null);
  const { filters, reset } = useFilterStore();
  const { status, allContacts, contacts, retry } = useContacts(preview === 'error');
  const isDesktop = useIsDesktop();
  const currency = useCurrency();

  // Persisted column prefs load AFTER first paint so SSR markup and the first
  // client render agree (same hydration rule as the theme).
  const { prefs, hydrate } = useColumnStore();
  useEffect(() => {
    hydrate();
  }, [hydrate]);

  const effectiveStatus = preview === 'loading' ? 'loading' : preview === 'error' ? 'error' : preview === 'empty' ? 'ready' : status;
  const effectiveContacts = useMemo(() => (preview === 'empty' ? [] : contacts), [preview, contacts]);
  const effectiveTotal = preview === 'empty' ? 0 : allContacts.length;
  const hasActiveFilters = countActiveFilters(filters) > 0;

  const headerHScrollRef = useRef<ScrollView>(null);
  const visibleColumns = useMemo(() => resolveVisibleColumns(prefs), [prefs]);
  // Desktop flex-fill: surplus pane width flows to the flexWeight columns.
  // The pane is MEASURED (onLayout), not derived from the window — estimates
  // miss the vertical scrollbar and leave a sliver of horizontal overflow.
  const [paneWidth, setPaneWidth] = useState(0);
  const columnWidths = useMemo(
    () => resolveColumnWidths(visibleColumns, isDesktop ? paneWidth : 0),
    [visibleColumns, isDesktop, paneWidth]
  );
  const widthOf = (column: TableColumn) => columnWidths.get(column.key) ?? column.width;
  const bodyWidth = useMemo(
    () => visibleColumns.reduce((sum, c) => sum + (columnWidths.get(c.key) ?? c.width), 0),
    [visibleColumns, columnWidths]
  );
  const [sort, setSort] = useState<SortState | null>(null);
  // A sort on a hidden column would invisibly reorder rows — suspend it until
  // the column is shown again (the Name column is always visible).
  const activeSort = useMemo(() => {
    if (!sort || sort.field === 'name') return sort;
    return visibleColumns.some((c) => c.sortField === sort.field) ? sort : null;
  }, [sort, visibleColumns]);
  const sortedContacts = useMemo(() => sortContacts(effectiveContacts, activeSort), [effectiveContacts, activeSort]);
  const toggleSort = (field: keyof Contact) => setSort((s) => nextSortState(s, field));
  const directionFor = (field: keyof Contact) => (activeSort?.field === field ? activeSort.direction : null);
  const sortLabel = (header: string, field: keyof Contact) =>
    `Sort by ${header}${activeSort?.field === field ? `, currently ${activeSort.direction === 'asc' ? 'ascending' : 'descending'}` : ''}`;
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
        rightExtra={
          <>
            <PreviewStateMenu value={preview} onChange={setPreview} />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Column settings"
              onPress={() => setColumnsOpen(true)}
              hitSlop={8}
              style={({ pressed }) => [styles.columnsButton, { borderColor: tokens.outlineVariant }, pressed && { opacity: 0.8 }]}
            >
              <Text style={[styles.columnsLabel, { color: tokens.onSurface }]}>Columns</Text>
            </Pressable>
          </>
        }
      />
      <SearchBox />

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
              <TableCell
                type="header"
                width={NAME_WIDTH}
                label="Name"
                sortDirection={directionFor('name')}
                onPress={() => toggleSort('name')}
                accessibilityLabel={sortLabel('Name', 'name')}
              />
            </View>
            <ScrollView ref={headerHScrollRef} style={styles.headerHScroll} horizontal scrollEnabled={false} showsHorizontalScrollIndicator={false}>
              <View style={[styles.row, { width: bodyWidth }]}>
                {visibleColumns.map((c) => (
                  <TableCell
                    key={c.key}
                    type="header"
                    width={widthOf(c)}
                    label={c.header}
                    sortDirection={c.sortField ? directionFor(c.sortField) : null}
                    onPress={c.sortField ? () => toggleSort(c.sortField!) : undefined}
                    accessibilityLabel={c.sortField ? sortLabel(c.header, c.sortField) : undefined}
                  />
                ))}
              </View>
            </ScrollView>
          </View>

          <ScrollView style={styles.bodyVertical}>
            <View style={styles.bodyRowGroup}>
              <View style={frozenStyle}>
                {sortedContacts.map((contact, i) => (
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
                onLayout={(e) => setPaneWidth(e.nativeEvent.layout.width)}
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
                  {sortedContacts.map((contact, i) => (
                    <Pressable
                      key={contact.id}
                      style={styles.row}
                      accessibilityRole="button"
                      accessibilityLabel={`Open details for ${contact.name}`}
                      onPress={() => setDetailContact(contact)}
                    >
                      {visibleColumns.map((column) => renderDataCell(column, widthOf(column), contact, i % 2 === 1, currency))}
                    </Pressable>
                  ))}
                </View>
              </ScrollView>
            </View>
          </ScrollView>
        </View>
      )}

      <FiltersSheet visible={filtersOpen} onClose={() => setFiltersOpen(false)} allContacts={allContacts} />
      <ColumnManagerSheet visible={columnsOpen} onClose={() => setColumnsOpen(false)} />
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
  columnsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 32,
    paddingHorizontal: 10,
    borderRadius: 8,
    borderWidth: 1,
  },
  columnsLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
});
