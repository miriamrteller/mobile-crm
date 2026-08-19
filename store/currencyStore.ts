import { create } from 'zustand';

import { DEFAULT_CURRENCY } from '../contracts/contact.v1';
import { IS_DEMO_DATA } from '../lib/contactsProvider';

interface CurrencyStore {
  /** Currency declared by the data source (contract envelope; demo data is USD). */
  providerCurrency: string;
  /** Demo-only display override from the preview menu; never set in remote builds. */
  demoOverride: string | null;
  setProviderCurrency: (currency: string) => void;
  setDemoOverride: (currency: string | null) => void;
}

export const useCurrencyStore = create<CurrencyStore>((set) => ({
  providerCurrency: DEFAULT_CURRENCY,
  demoOverride: null,
  setProviderCurrency: (currency) => set({ providerCurrency: currency }),
  setDemoOverride: (currency) => set({ demoOverride: currency }),
}));

/** The currency every dealValue is displayed in. Data source wins; the demo picker can override it in demo builds only. */
export function useCurrency(): string {
  const { providerCurrency, demoOverride } = useCurrencyStore();
  return (IS_DEMO_DATA && demoOverride) || providerCurrency;
}
