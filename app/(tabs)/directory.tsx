import React, { useMemo, useRef, useState } from 'react';
import { SectionList, StyleSheet, View } from 'react-native';

import { AlphabetIndexRail } from '../../components/AlphabetIndexRail';
import { ContactDetailSheet } from '../../components/ContactDetailSheet';
import { ContactRow } from '../../components/ContactRow';
import { FiltersSheet } from '../../components/FiltersSheet';
import { GroupHeader } from '../../components/GroupHeader';
import { ListStatus } from '../../components/ListStatus';
import { PreviewStateMenu, type PreviewState } from '../../components/PreviewStateMenu';
import { ScreenHeader } from '../../components/ScreenHeader';
import { SearchBox } from '../../components/SearchBox';
import { SkeletonRow } from '../../components/SkeletonRow';
import { useContacts } from '../../hooks/useContacts';
import { useIsDesktop } from '../../hooks/useIsDesktop';
import { countActiveFilters } from '../../lib/filterContacts';
import { groupAlphabetically } from '../../lib/groupContacts';
import { useFilterStore } from '../../store/filterStore';
import { LIST_MAX_WIDTH } from '../../theme/layout';
import { useTheme } from '../../theme/ThemeProvider';
import type { Contact } from '../../types/contact';

export default function AZDirectoryScreen() {
  const { tokens } = useTheme();
  const isDesktop = useIsDesktop();
  const [preview, setPreview] = useState<PreviewState>('auto');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [detailContact, setDetailContact] = useState<Contact | null>(null);
  const [activeLetter, setActiveLetter] = useState<string | null>(null);
  const { filters, reset } = useFilterStore();
  const { status, allContacts, contacts, retry } = useContacts(preview === 'error');
  const listRef = useRef<SectionList<Contact>>(null);

  const effectiveStatus = preview === 'loading' ? 'loading' : preview === 'error' ? 'error' : preview === 'empty' ? 'ready' : status;
  const effectiveContacts = useMemo(() => (preview === 'empty' ? [] : contacts), [preview, contacts]);
  const effectiveTotal = preview === 'empty' ? 0 : allContacts.length;
  const hasActiveFilters = countActiveFilters(filters) > 0;

  const sections = useMemo(() => groupAlphabetically(effectiveContacts), [effectiveContacts]);
  const railLetters = useMemo(() => '#ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''), []);

  const jumpTo = (letter: string) => {
    const sectionIndex = sections.findIndex((s) => s.key === letter);
    if (sectionIndex === -1) return;
    setActiveLetter(letter);
    listRef.current?.scrollToLocation({ sectionIndex, itemIndex: 0, animated: true, viewPosition: 0 });
  };

  return (
    <View style={[styles.container, isDesktop && styles.desktopColumn, { backgroundColor: tokens.surfaceContainerLowest }]}>
      <ScreenHeader
        title="A–Z Directory"
        totalCount={effectiveTotal}
        shownCount={effectiveContacts.length}
        filters={filters}
        onOpenFilters={() => setFiltersOpen(true)}
        rightExtra={<PreviewStateMenu value={preview} onChange={setPreview} />}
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
        <ListStatus title="Couldn't load the directory" message="Something went wrong reaching the server." actionLabel="Retry" onAction={retry} />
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
        <View style={styles.body}>
          <SectionList
            ref={listRef}
            style={styles.list}
            sections={sections}
            keyExtractor={(item) => item.id}
            renderSectionHeader={({ section }) => <GroupHeader label={section.letter} count={section.data.length} />}
            renderItem={({ item }) => (
              <ContactRow contact={item} expanded={false} onToggleExpand={() => setDetailContact(item)} />
            )}
            onScrollToIndexFailed={() => {}}
            stickySectionHeadersEnabled
            contentContainerStyle={styles.listContent}
          />
          <AlphabetIndexRail letters={railLetters} activeLetter={activeLetter} onSelect={jumpTo} />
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
  desktopColumn: {
    width: '100%',
    maxWidth: LIST_MAX_WIDTH,
    alignSelf: 'center',
  },
  body: {
    flex: 1,
    flexDirection: 'row',
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingBottom: 24,
  },
});
