import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { countActiveFilters, type ContactFilters } from '../lib/filterContacts';
import { useTheme } from '../theme/ThemeProvider';

interface Props {
  title: string;
  totalCount: number;
  shownCount: number;
  filters: ContactFilters;
  onOpenFilters: () => void;
  /** Extra control rendered to the left of the Filters button (e.g. the dev state menu). */
  rightExtra?: React.ReactNode;
}

export function ScreenHeader({ title, totalCount, shownCount, filters, onOpenFilters, rightExtra }: Props) {
  const { tokens } = useTheme();
  const activeCount = countActiveFilters(filters);

  // Screen-reader announcement when search/filters change the result count.
  // Debounced so typing in the search box doesn't announce every keystroke;
  // the first render is skipped (the visible header already gives context).
  const [announced, setAnnounced] = useState('');
  const isFirstCount = useRef(true);
  useEffect(() => {
    if (isFirstCount.current) {
      isFirstCount.current = false;
      return;
    }
    const message = `${shownCount} of ${totalCount} contacts shown`;
    const timer = setTimeout(() => {
      setAnnounced(message);
      if (Platform.OS === 'ios') AccessibilityInfo.announceForAccessibility(message);
    }, 500);
    return () => clearTimeout(timer);
  }, [shownCount, totalCount]);

  return (
    <View style={styles.row}>
      <View accessibilityLiveRegion="polite" style={styles.liveRegion}>
        <Text>{announced}</Text>
      </View>
      <View>
        <Text accessibilityRole="header" style={[styles.title, { color: tokens.onSurface }]}>
          {title}
        </Text>
        <Text style={[styles.subtitle, { color: tokens.onSurfaceMuted }]}>
          {totalCount} contact{totalCount === 1 ? '' : 's'} · {shownCount} shown
        </Text>
      </View>
      <View style={styles.actions}>
      {rightExtra}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={activeCount > 0 ? `Filters, ${activeCount} active` : 'Filters'}
        onPress={onOpenFilters}
        hitSlop={8}
        style={({ pressed }) => [styles.filtersButton, { borderColor: tokens.outlineVariant }, pressed && { opacity: 0.8 }]}
      >
        <Text style={[styles.filtersLabel, { color: tokens.onSurface }]}>Filters</Text>
        {activeCount > 0 && (
          <View style={[styles.badge, { backgroundColor: tokens.primary }]}>
            <Text style={[styles.badgeLabel, { color: tokens.onPrimary }]}>{activeCount}</Text>
          </View>
        )}
      </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // Present for assistive tech, invisible to sighted users. Kept in-flow
  // (1px, clipped) rather than display:none so aria-live keeps firing.
  liveRegion: {
    position: 'absolute',
    width: 1,
    height: 1,
    overflow: 'hidden',
    opacity: 0,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 6,
    paddingBottom: 6,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
  },
  subtitle: {
    fontSize: 11,
    marginTop: 1,
  },
  filtersButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    minHeight: 32,
    paddingHorizontal: 10,
    borderRadius: 8,
    borderWidth: 1,
  },
  filtersLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  badge: {
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  badgeLabel: {
    fontSize: 10,
    fontWeight: '700',
  },
});
