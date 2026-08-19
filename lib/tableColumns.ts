import type { Contact } from '../types/contact';

export interface TableColumn {
  key: string;
  width: number;
  header: string;
  /** Contact field this column sorts on; absent = not sortable. */
  sortField?: keyof Contact;
  /** Share of leftover width this column absorbs when the table is wider than its content (desktop flex-fill). */
  flexWeight?: number;
}

/** Width of the frozen Name column (not part of the manageable set — it's the anchor). */
export const NAME_WIDTH = 150;

/** The manageable data columns, in default order. The action column is appended automatically and is not manageable. */
export const TABLE_COLUMNS: TableColumn[] = [
  { key: 'company', width: 130, header: 'Company', sortField: 'company' },
  { key: 'stage', width: 105, header: 'Stage', sortField: 'stage' },
  { key: 'channel', width: 115, header: 'Channel', sortField: 'channel' },
  { key: 'dealValue', width: 90, header: 'Deal value', sortField: 'dealValueUsd' },
  { key: 'lastContacted', width: 110, header: 'Last contacted', sortField: 'lastContactedAt' },
  { key: 'lastCommNote', width: 200, header: 'Last communication', sortField: 'lastCommunicationNote', flexWeight: 2 },
  { key: 'nextFollowUp', width: 110, header: 'Next follow-up', sortField: 'nextFollowUpAt' },
  { key: 'productPurchased', width: 140, header: 'Product purchased', sortField: 'lastProductPurchased' },
  { key: 'productInquired', width: 140, header: 'Product inquired', sortField: 'lastProductInquired' },
  { key: 'previousClient', width: 110, header: 'Previous client', sortField: 'previousClient' },
  { key: 'marketingConsent', width: 130, header: 'Consent', sortField: 'marketingConsent' },
  { key: 'owner', width: 100, header: 'Owner', sortField: 'owner' },
  { key: 'note', width: 220, header: 'Note', sortField: 'note', flexWeight: 3 },
];

export const ACTION_COLUMN: TableColumn = { key: 'action', width: 44, header: '' };

export const DEFAULT_COLUMN_ORDER: string[] = TABLE_COLUMNS.map((c) => c.key);

export const COLUMN_BY_KEY: Record<string, TableColumn> = Object.fromEntries(TABLE_COLUMNS.map((c) => [c.key, c]));
