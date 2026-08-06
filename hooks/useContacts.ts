import { useCallback, useEffect, useState } from 'react';

import { seedContacts } from '../data/seedContacts';
import { applyFilters } from '../lib/filterContacts';
import { useFilterStore } from '../store/filterStore';
import type { Contact } from '../types/contact';

interface State {
  status: 'loading' | 'error' | 'ready';
  contacts: Contact[];
}

/** Simulates fetching the contact list (brief loading delay, deterministic) and applies the active filter store. */
export function useContacts(simulateError = false) {
  const { filters } = useFilterStore();
  const [state, setState] = useState<State>({ status: 'loading', contacts: [] });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setState((s) => ({ ...s, status: 'loading' }));
    const timer = setTimeout(() => {
      if (cancelled) return;
      if (simulateError) {
        setState({ status: 'error', contacts: [] });
      } else {
        setState({ status: 'ready', contacts: seedContacts });
      }
    }, 400);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [simulateError, attempt]);

  const retry = useCallback(() => setAttempt((a) => a + 1), []);

  const filtered = state.status === 'ready' ? applyFilters(state.contacts, filters) : [];

  return {
    status: state.status,
    allContacts: state.contacts,
    contacts: filtered,
    hasActiveFilters: JSON.stringify(filters) !== JSON.stringify({ stages: [], channels: [], previousClient: 'any', marketingConsent: 'any' }),
    retry,
  };
}
