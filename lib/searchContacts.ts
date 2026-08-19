import type { Contact } from '../types/contact';

const COMBINING_DIACRITICS = /[̀-ͯ]/g;

function normalize(value: string): string {
  return value.normalize('NFD').replace(COMBINING_DIACRITICS, '').toLowerCase();
}

/** Identity + free-text fields only — structured fields (stage, channel, dates, products) belong to filters, not search. */
const SEARCH_FIELDS = ['name', 'company', 'email', 'phone', 'note', 'lastCommunicationNote'] as const;

/** Case- and diacritic-insensitive substring match across the searchable fields. Empty/whitespace query matches everything. */
export function searchContacts(contacts: Contact[], query: string): Contact[] {
  const needle = normalize(query.trim());
  if (!needle) return contacts;
  return contacts.filter((contact) =>
    SEARCH_FIELDS.some((field) => {
      const value = contact[field];
      return value !== null && normalize(value).includes(needle);
    })
  );
}
