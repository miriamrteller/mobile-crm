import { create } from 'zustand';

import {
  DEFAULT_COLUMN_PREFS,
  moveColumn,
  sanitizeColumnPrefs,
  toggleColumnHidden,
  type ColumnPrefs,
} from '../lib/columnPrefs';

const STORAGE_KEY = 'crm-column-prefs-v1';

// Web-only persistence for now (localStorage); native runs in-memory until an
// AsyncStorage adapter is added. Guarded so SSR/static render never touches it.
function readPersisted(): ColumnPrefs | null {
  try {
    if (typeof localStorage === 'undefined') return null;
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? sanitizeColumnPrefs(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

function writePersisted(prefs: ColumnPrefs): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Storage full/blocked — preferences simply won't survive the session.
  }
}

interface ColumnStore {
  prefs: ColumnPrefs;
  /** Load persisted prefs. Called in an effect AFTER first render so SSR markup and first client paint agree (no hydration mismatch). */
  hydrate: () => void;
  move: (key: string, direction: 'up' | 'down') => void;
  toggleHidden: (key: string) => void;
  resetColumns: () => void;
}

export const useColumnStore = create<ColumnStore>((set) => ({
  prefs: DEFAULT_COLUMN_PREFS,
  hydrate: () => {
    const persisted = readPersisted();
    if (persisted) set({ prefs: persisted });
  },
  move: (key, direction) =>
    set((s) => {
      const prefs = moveColumn(s.prefs, key, direction);
      writePersisted(prefs);
      return { prefs };
    }),
  toggleHidden: (key) =>
    set((s) => {
      const prefs = toggleColumnHidden(s.prefs, key);
      writePersisted(prefs);
      return { prefs };
    }),
  resetColumns: () => {
    writePersisted(DEFAULT_COLUMN_PREFS);
    set({ prefs: DEFAULT_COLUMN_PREFS });
  },
}));
