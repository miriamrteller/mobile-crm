import type { Contact } from '../types/contact';

export type SortDirection = 'asc' | 'desc';

export interface SortState {
  field: keyof Contact;
  direction: SortDirection;
}

/**
 * Stable sort with nulls ALWAYS last regardless of direction — a null isn't
 * "smaller", it's absent, and absent rows shouldn't lead the list just
 * because the user flipped the arrow.
 */
export function sortContacts(contacts: Contact[], sort: SortState | null): Contact[] {
  if (!sort) return contacts;
  const { field, direction } = sort;
  const sign = direction === 'asc' ? 1 : -1;
  return [...contacts].sort((a, b) => {
    const av = a[field];
    const bv = b[field];
    if (av === null && bv === null) return 0;
    if (av === null) return 1;
    if (bv === null) return -1;
    if (typeof av === 'number' && typeof bv === 'number') return (av - bv) * sign;
    if (typeof av === 'boolean' && typeof bv === 'boolean') return (Number(av) - Number(bv)) * sign;
    return String(av).localeCompare(String(bv), undefined, { sensitivity: 'base' }) * sign;
  });
}

/** Click cycle: none -> asc -> desc -> none. */
export function nextSortState(current: SortState | null, field: keyof Contact): SortState | null {
  if (!current || current.field !== field) return { field, direction: 'asc' };
  if (current.direction === 'asc') return { field, direction: 'desc' };
  return null;
}
