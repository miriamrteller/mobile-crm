import { useCallback, useEffect, useState } from 'react';

import { contactsProvider } from '../lib/contactsProvider';
import { applyFilters, countActiveFilters } from '../lib/filterContacts';
import { searchContacts } from '../lib/searchContacts';
import { useCurrencyStore } from '../store/currencyStore';
import { useFilterStore } from '../store/filterStore';
import type { Contact } from '../types/contact';

interface State {
  status: 'loading' | 'error' | 'ready';
  contacts: Contact[];
}

/** Fetches contacts through the configured provider (demo seed data or a remote contract endpoint) and applies the active filter store. */
export function useContacts(simulateError = false) {
  const { filters, searchQuery } = useFilterStore();
  const [state, setState] = useState<State>({ status: 'loading', contacts: [] });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setState((s) => ({ ...s, status: 'loading' }));
    if (simulateError) {
      const timer = setTimeout(() => {
        if (!cancelled) setState({ status: 'error', contacts: [] });
      }, 400);
      return () => {
        cancelled = true;
        clearTimeout(timer);
      };
    }
    contactsProvider
      .fetchContacts()
      .then((result) => {
        if (cancelled) return;
        useCurrencyStore.getState().setProviderCurrency(result.currency);
        setState({ status: 'ready', contacts: result.contacts });
      })
      .catch(() => {
        if (!cancelled) setState({ status: 'error', contacts: [] });
      });
    return () => {
      cancelled = true;
    };
  }, [simulateError, attempt]);

  const retry = useCallback(() => setAttempt((a) => a + 1), []);

  const filtered = state.status === 'ready' ? searchContacts(applyFilters(state.contacts, filters), searchQuery) : [];

  return {
    status: state.status,
    allContacts: state.contacts,
    contacts: filtered,
    hasActiveFilters: countActiveFilters(filters) > 0 || searchQuery.trim().length > 0,
    retry,
  };
}
