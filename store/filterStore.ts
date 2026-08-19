import { create } from 'zustand';

import { EMPTY_FILTERS, type ContactFilters, type TriState } from '../lib/filterContacts';
import type { Channel, Stage } from '../types/contact';

interface FilterStore {
  filters: ContactFilters;
  /** Free-text search query, composed with the facet filters everywhere. */
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  toggleStage: (stage: Stage) => void;
  toggleChannel: (channel: Channel) => void;
  setPreviousClient: (state: TriState) => void;
  setMarketingConsent: (state: TriState) => void;
  toggleProductPurchased: (product: string) => void;
  toggleProductInquired: (product: string) => void;
  reset: () => void;
}

function toggleInList<T>(list: T[], value: T): T[] {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}

export const useFilterStore = create<FilterStore>((set) => ({
  filters: EMPTY_FILTERS,
  searchQuery: '',
  setSearchQuery: (query) => set({ searchQuery: query }),
  toggleStage: (stage) =>
    set((s) => ({ filters: { ...s.filters, stages: toggleInList(s.filters.stages, stage) } })),
  toggleChannel: (channel) =>
    set((s) => ({ filters: { ...s.filters, channels: toggleInList(s.filters.channels, channel) } })),
  setPreviousClient: (state) => set((s) => ({ filters: { ...s.filters, previousClient: state } })),
  setMarketingConsent: (state) => set((s) => ({ filters: { ...s.filters, marketingConsent: state } })),
  toggleProductPurchased: (product) =>
    set((s) => ({ filters: { ...s.filters, productsPurchased: toggleInList(s.filters.productsPurchased, product) } })),
  toggleProductInquired: (product) =>
    set((s) => ({ filters: { ...s.filters, productsInquired: toggleInList(s.filters.productsInquired, product) } })),
  reset: () => set({ filters: EMPTY_FILTERS, searchQuery: '' }),
}));
