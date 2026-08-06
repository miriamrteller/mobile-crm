import { alphaKey } from './formatters';
import type { Contact, Stage } from '../types/contact';

export type GroupBy = 'lastContacted' | 'stage' | 'company';

export interface ContactGroup {
  key: string;
  label: string;
  data: Contact[];
}

const STAGE_ORDER: Stage[] = ['New', 'Contacted', 'Qualified', 'Proposal', 'Won', 'Lost'];

function lastContactedBucket(iso: string | null, now: Date): { key: string; label: string; order: number } {
  if (!iso) return { key: 'never', label: 'Never contacted', order: 4 };
  const days = Math.floor((now.getTime() - new Date(iso).getTime()) / (1000 * 60 * 60 * 24));
  if (days <= 0) return { key: 'today', label: 'Today', order: 0 };
  if (days <= 7) return { key: 'week', label: 'This week', order: 1 };
  if (days <= 30) return { key: 'month', label: 'This month', order: 2 };
  return { key: 'older', label: 'Older', order: 3 };
}

/** Groups contacts for the list screen. Stable, deterministic ordering per group-by mode. */
export function groupContacts(contacts: Contact[], groupBy: GroupBy, now: Date = new Date()): ContactGroup[] {
  if (groupBy === 'stage') {
    return STAGE_ORDER.map((stage) => ({
      key: stage,
      label: stage,
      data: contacts.filter((c) => c.stage === stage),
    })).filter((g) => g.data.length > 0);
  }

  if (groupBy === 'company') {
    const byCompany = new Map<string, Contact[]>();
    for (const contact of contacts) {
      const key = contact.company ?? 'No company';
      if (!byCompany.has(key)) byCompany.set(key, []);
      byCompany.get(key)!.push(contact);
    }
    return [...byCompany.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([label, data]) => ({ key: label, label, data }));
  }

  const buckets = new Map<string, { label: string; order: number; data: Contact[] }>();
  for (const contact of contacts) {
    const bucket = lastContactedBucket(contact.lastContactedAt, now);
    if (!buckets.has(bucket.key)) buckets.set(bucket.key, { label: bucket.label, order: bucket.order, data: [] });
    buckets.get(bucket.key)!.data.push(contact);
  }
  return [...buckets.entries()]
    .sort(([, a], [, b]) => a.order - b.order)
    .map(([key, { label, data }]) => ({ key, label, data }));
}

export interface AlphaSection {
  key: string;
  letter: string;
  data: Contact[];
}

/** A-Z sections, sorted by name within each letter. */
export function groupAlphabetically(contacts: Contact[]): AlphaSection[] {
  const byLetter = new Map<string, Contact[]>();
  for (const contact of contacts) {
    const key = alphaKey(contact.name);
    if (!byLetter.has(key)) byLetter.set(key, []);
    byLetter.get(key)!.push(contact);
  }
  return [...byLetter.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, data]) => ({ key, letter: key, data: [...data].sort((a, b) => a.name.localeCompare(b.name)) }));
}
