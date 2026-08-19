import React, { useMemo, useState } from 'react';
import { SectionList, StyleSheet, View } from 'react-native';

import { ContactRow } from '../../components/ContactRow';
import { FiltersSheet } from '../../components/FiltersSheet';
import { GroupHeader } from '../../components/GroupHeader';
import { ListStatus } from '../../components/ListStatus';
import { PreviewStateMenu, type PreviewState } from '../../components/PreviewStateMenu';
import { ScreenHeader } from '../../components/ScreenHeader';
import { SegmentedSwitcher } from '../../components/SegmentedSwitcher';
import { SkeletonRow } from '../../components/SkeletonRow';
import { useContacts } from '../../hooks/useContacts';
import { countActiveFilters } from '../../lib/filterContacts';
import { groupContacts, type GroupBy } from '../../lib/groupContacts';
import { useFilterStore } from '../../store/filterStore';
import { useTheme } from '../../theme/ThemeProvider';

const GROUP_OPTIONS: { key: GroupBy; label: string }[] = [
  { key: 'lastContacted', label: 'Last contacted' },
  { key: 'nextFollowUp', label: 'Next follow-up' },
  { key: 'stage', label: 'Stage' },
  { key: 'channel', label: 'Channel' },
  { key: 'company', label: 'Company' },
  { key: 'productPurchased', label: 'Product' },
];

export default function ContactListScreen() {
  const { tokens } = useTheme();
  const [preview, setPreview] = useState<PreviewState>('auto');
  const [groupBy, setGroupBy] = useState<GroupBy>('lastContacted');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const { filters, reset } = useFilterStore();

  const { status, allContacts, contacts, retry } = useContacts(preview === 'error');
  const effectiveStatus = preview === 'loading' ? 'loading' : preview === 'error' ? 'error' : preview === 'empty' ? 'ready' : status;
  const effectiveContacts = useMemo(() => (preview === 'empty' ? [] : contacts), [preview, contacts]);
  const effectiveTotal = preview === 'empty' ? 0 : allContacts.length;

  const sections = useMemo(() => groupContacts(effectiveContacts, groupBy), [effectiveContacts, groupBy]);
  const hasActiveFilters = countActiveFilters(filters) > 0;

  return (
    <View style={[styles.container, { backgroundColor: tokens.surfaceContainerLowest }]}>
      <ScreenHeader
        title="Contacts"
        totalCount={effectiveTotal}
        shownCount={effectiveContacts.length}
        filters={filters}
        onOpenFilters={() => setFiltersOpen(true)}
        rightExtra={<PreviewStateMenu value={preview} onChange={setPreview} />}
      />
      <SegmentedSwitcher label="Group by" options={GROUP_OPTIONS} value={groupBy} onChange={setGroupBy} />

      {effectiveStatus === 'loading' && (
        <View>
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonRow key={i} />
          ))}
        </View>
      )}

      {effectiveStatus === 'error' && (
        <ListStatus
          title="Couldn't load contacts"
          message="Something went wrong reaching the server. Check your connection and try again."
          actionLabel="Retry"
          onAction={retry}
        />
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
        <SectionList
          sections={sections}
          keyExtractor={(item) => item.id}
          renderSectionHeader={({ section }) => <GroupHeader label={section.label} count={section.data.length} />}
          renderItem={({ item }) => (
            <ContactRow
              contact={item}
              expanded={expandedId === item.id}
              onToggleExpand={() => setExpandedId((id) => (id === item.id ? null : item.id))}
            />
          )}
          stickySectionHeadersEnabled
          contentContainerStyle={styles.listContent}
        />
      )}

      <FiltersSheet visible={filtersOpen} onClose={() => setFiltersOpen(false)} allContacts={allContacts} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    overflow: 'hidden',
  },
  listContent: {
    paddingBottom: 24,
  },
});
