import { alphaKey } from './formatters';
import type { Channel, Contact, Stage } from '../types/contact';

export type GroupBy = 'lastContacted' | 'nextFollowUp' | 'stage' | 'channel' | 'company' | 'productPurchased';

export interface ContactGroup {
  key: string;
  label: string;
  data: Contact[];
}

const STAGE_ORDER: Stage[] = ['New', 'Contacted', 'Qualified', 'Proposal', 'Won', 'Lost'];
const CHANNEL_ORDER: Channel[] = ['Email', 'Website', 'WhatsApp', 'LinkedIn', 'Instagram'];

interface Bucket {
  key: string;
  label: string;
  order: number;
}

function lastContactedBucket(iso: string | null, now: Date): Bucket {
  if (!iso) return { key: 'never', label: 'Never contacted', order: 4 };
  const days = Math.floor((now.getTime() - new Date(iso).getTime()) / (1000 * 60 * 60 * 24));
  if (days <= 0) return { key: 'today', label: 'Today', order: 0 };
  if (days <= 7) return { key: 'week', label: 'This week', order: 1 };
  if (days <= 30) return { key: 'month', label: 'This month', order: 2 };
  return { key: 'older', label: 'Older', order: 3 };
}

// The triage view: overdue first, then today, then the near future. "Next
// activity date" is a first-class column in Pipedrive/HubSpot for the same
// reason — the question a rep brings to the list is "who do I chase now."
function nextFollowUpBucket(iso: string | null, now: Date): Bucket {
  if (!iso) return { key: 'none', label: 'No follow-up scheduled', order: 4 };
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const due = new Date(iso);
  if (due < startOfToday) return { key: 'overdue', label: 'Overdue', order: 0 };
  const days = Math.floor((due.getTime() - startOfToday.getTime()) / (1000 * 60 * 60 * 24));
  if (days === 0) return { key: 'today', label: 'Today', order: 1 };
  if (days <= 7) return { key: 'week', label: 'This week', order: 2 };
  return { key: 'later', label: 'Later', order: 3 };
}

function groupByBuckets(contacts: Contact[], toBucket: (c: Contact) => Bucket): ContactGroup[] {
  const buckets = new Map<string, { label: string; order: number; data: Contact[] }>();
  for (const contact of contacts) {
    const bucket = toBucket(contact);
    if (!buckets.has(bucket.key)) buckets.set(bucket.key, { label: bucket.label, order: bucket.order, data: [] });
    buckets.get(bucket.key)!.data.push(contact);
  }
  return [...buckets.entries()]
    .sort(([, a], [, b]) => a.order - b.order)
    .map(([key, { label, data }]) => ({ key, label, data }));
}

/** Groups contacts by a string field, alphabetically, with the null group forced last. */
function groupByField(contacts: Contact[], field: (c: Contact) => string | null, nullLabel: string): ContactGroup[] {
  const byValue = new Map<string, Contact[]>();
  for (const contact of contacts) {
    const key = field(contact) ?? nullLabel;
    if (!byValue.has(key)) byValue.set(key, []);
    byValue.get(key)!.push(contact);
  }
  return [...byValue.entries()]
    .sort(([a], [b]) => {
      if (a === nullLabel) return 1;
      if (b === nullLabel) return -1;
      return a.localeCompare(b);
    })
    .map(([label, data]) => ({ key: label, label, data }));
}

/** Groups contacts for the list screen. Stable, deterministic ordering per group-by mode. */
export function groupContacts(contacts: Contact[], groupBy: GroupBy, now: Date = new Date()): ContactGroup[] {
  switch (groupBy) {
    case 'stage':
      return STAGE_ORDER.map((stage) => ({
        key: stage,
        label: stage,
        data: contacts.filter((c) => c.stage === stage),
      })).filter((g) => g.data.length > 0);
    case 'channel':
      return CHANNEL_ORDER.map((channel) => ({
        key: channel,
        label: channel,
        data: contacts.filter((c) => c.channel === channel),
      })).filter((g) => g.data.length > 0);
    case 'company':
      return groupByField(contacts, (c) => c.company, 'No company');
    case 'productPurchased':
      return groupByField(contacts, (c) => c.lastProductPurchased, 'No purchase yet');
    case 'nextFollowUp':
      return groupByBuckets(contacts, (c) => nextFollowUpBucket(c.nextFollowUpAt, now));
    case 'lastContacted':
    default:
      return groupByBuckets(contacts, (c) => lastContactedBucket(c.lastContactedAt, now));
  }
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
