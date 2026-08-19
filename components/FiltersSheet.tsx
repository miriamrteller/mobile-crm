import React from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { applyFilters, distinctProducts } from '../lib/filterContacts';
import { searchContacts } from '../lib/searchContacts';
import { useFilterStore } from '../store/filterStore';
import { useTheme } from '../theme/ThemeProvider';
import type { Channel, Contact, Stage } from '../types/contact';
import { FilterChip } from './FilterChip';
import { FocusScope } from './FocusScope';
import { Sheet } from './Sheet';

const STAGES: Stage[] = ['New', 'Contacted', 'Qualified', 'Proposal', 'Won', 'Lost'];
const CHANNELS: Channel[] = ['Email', 'Website', 'WhatsApp', 'LinkedIn', 'Instagram'];

interface Props {
  visible: boolean;
  onClose: () => void;
  allContacts: Contact[];
}

export function FiltersSheet({ visible, onClose, allContacts }: Props) {
  const { tokens } = useTheme();
  const { filters, searchQuery, toggleStage, toggleChannel, setPreviousClient, setMarketingConsent, toggleProductPurchased, toggleProductInquired, reset } = useFilterStore();
  const matchCount = searchContacts(applyFilters(allContacts, filters), searchQuery).length;
  const purchasedOptions = distinctProducts(allContacts, 'lastProductPurchased');
  const inquiredOptions = distinctProducts(allContacts, 'lastProductInquired');

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable
        accessibilityLabel="Close filters"
        accessibilityRole="button"
        style={[styles.backdrop, { backgroundColor: tokens.scrim, opacity: 0.4 }]}
        onPress={onClose}
      />
      <FocusScope onEscape={onClose} style={styles.sheetContainer}>
        <Sheet variant="filter">
          <View style={styles.titleRow}>
            <Text accessibilityRole="header" style={[styles.title, { color: tokens.onSurface }]}>
              Filters
            </Text>
            <Pressable accessibilityRole="button" accessibilityLabel="Reset all filters" onPress={reset}>
              <Text style={[styles.reset, { color: tokens.primary }]}>Reset</Text>
            </Pressable>
          </View>

          <ScrollView style={styles.groups} showsVerticalScrollIndicator={false}>
            <FilterGroup label="Pipeline stage">
              {STAGES.map((stage) => (
                <FilterChip key={stage} label={stage} selected={filters.stages.includes(stage)} onPress={() => toggleStage(stage)} />
              ))}
            </FilterGroup>

            <FilterGroup label="Contacted from">
              {CHANNELS.map((channel) => (
                <FilterChip key={channel} label={channel} selected={filters.channels.includes(channel)} onPress={() => toggleChannel(channel)} />
              ))}
            </FilterGroup>

            <FilterGroup label="Previous client">
              <FilterChip label="Yes" selected={filters.previousClient === 'yes'} onPress={() => setPreviousClient(filters.previousClient === 'yes' ? 'any' : 'yes')} />
              <FilterChip label="No" selected={filters.previousClient === 'no'} onPress={() => setPreviousClient(filters.previousClient === 'no' ? 'any' : 'no')} />
              <FilterChip label="Any" selected={filters.previousClient === 'any'} onPress={() => setPreviousClient('any')} />
            </FilterGroup>

            <FilterGroup label="Marketing consent">
              <FilterChip label="Opted in" selected={filters.marketingConsent === 'yes'} onPress={() => setMarketingConsent(filters.marketingConsent === 'yes' ? 'any' : 'yes')} />
              <FilterChip label="Not opted in" selected={filters.marketingConsent === 'no'} onPress={() => setMarketingConsent(filters.marketingConsent === 'no' ? 'any' : 'no')} />
              <FilterChip label="Any" selected={filters.marketingConsent === 'any'} onPress={() => setMarketingConsent('any')} />
            </FilterGroup>

            {purchasedOptions.length > 0 && (
              <FilterGroup label="Product purchased">
                {purchasedOptions.map((product) => (
                  <FilterChip key={product} label={product} selected={filters.productsPurchased.includes(product)} onPress={() => toggleProductPurchased(product)} />
                ))}
              </FilterGroup>
            )}

            {inquiredOptions.length > 0 && (
              <FilterGroup label="Product inquired">
                {inquiredOptions.map((product) => (
                  <FilterChip key={product} label={product} selected={filters.productsInquired.includes(product)} onPress={() => toggleProductInquired(product)} />
                ))}
              </FilterGroup>
            )}
          </ScrollView>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Show ${matchCount} contact${matchCount === 1 ? '' : 's'}`}
            onPress={onClose}
            style={({ pressed }) => [styles.apply, { backgroundColor: tokens.primary }, pressed && { opacity: 0.9 }]}
          >
            <Text style={[styles.applyLabel, { color: tokens.onPrimary }]}>Show {matchCount} contacts</Text>
          </Pressable>
        </Sheet>
      </FocusScope>
    </Modal>
  );
}

function FilterGroup({ label, children }: { label: string; children: React.ReactNode }) {
  const { tokens } = useTheme();
  return (
    <View style={styles.group}>
      <Text style={[styles.groupLabel, { color: tokens.onSurfaceVariant }]}>{label}</Text>
      <View style={styles.chipWrap}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
  },
  sheetContainer: {
    maxHeight: '85%',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
  },
  reset: {
    fontSize: 14,
    fontWeight: '500',
  },
  groups: {
    maxHeight: 420,
  },
  group: {
    gap: 9,
    marginBottom: 16,
  },
  groupLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
  },
  apply: {
    height: 49,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  applyLabel: {
    fontSize: 16,
    fontWeight: '600',
  },
});
