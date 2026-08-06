import type { Channel, Contact, Stage } from '../types/contact';

export type TriState = 'any' | 'yes' | 'no';

export interface ContactFilters {
  stages: Stage[];
  channels: Channel[];
  previousClient: TriState;
  marketingConsent: TriState;
}

export const EMPTY_FILTERS: ContactFilters = {
  stages: [],
  channels: [],
  previousClient: 'any',
  marketingConsent: 'any',
};

function matchesTriState(value: boolean, state: TriState): boolean {
  if (state === 'any') return true;
  return state === 'yes' ? value : !value;
}

/** Pure filter predicate — empty stage/channel lists mean "any" (no restriction). */
export function applyFilters(contacts: Contact[], filters: ContactFilters): Contact[] {
  return contacts.filter((contact) => {
    if (filters.stages.length > 0 && !filters.stages.includes(contact.stage)) return false;
    if (filters.channels.length > 0 && !filters.channels.includes(contact.channel)) return false;
    if (!matchesTriState(contact.previousClient, filters.previousClient)) return false;
    if (!matchesTriState(contact.marketingConsent, filters.marketingConsent)) return false;
    return true;
  });
}

export function countActiveFilters(filters: ContactFilters): number {
  return (
    (filters.stages.length > 0 ? 1 : 0) +
    (filters.channels.length > 0 ? 1 : 0) +
    (filters.previousClient !== 'any' ? 1 : 0) +
    (filters.marketingConsent !== 'any' ? 1 : 0)
  );
}
