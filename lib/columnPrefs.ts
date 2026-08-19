import { ACTION_COLUMN, COLUMN_BY_KEY, DEFAULT_COLUMN_ORDER, type TableColumn } from './tableColumns';

export interface ColumnPrefs {
  /** Manageable column keys in display order (superset: includes hidden ones). */
  order: string[];
  /** Keys currently hidden. */
  hidden: string[];
}

export const DEFAULT_COLUMN_PREFS: ColumnPrefs = { order: DEFAULT_COLUMN_ORDER, hidden: [] };

/**
 * Makes persisted prefs safe against catalog drift: unknown keys (removed
 * columns) are dropped, new columns are appended in default order, hidden is
 * clamped to known keys. Never throws — bad input degrades to defaults.
 */
export function sanitizeColumnPrefs(raw: unknown): ColumnPrefs {
  if (typeof raw !== 'object' || raw === null) return DEFAULT_COLUMN_PREFS;
  const candidate = raw as Partial<ColumnPrefs>;
  const rawOrder = Array.isArray(candidate.order) ? candidate.order.filter((k): k is string => typeof k === 'string') : [];
  const known = rawOrder.filter((k) => k in COLUMN_BY_KEY);
  const missing = DEFAULT_COLUMN_ORDER.filter((k) => !known.includes(k));
  const order = [...known, ...missing];
  const hidden = (Array.isArray(candidate.hidden) ? candidate.hidden : []).filter(
    (k): k is string => typeof k === 'string' && k in COLUMN_BY_KEY
  );
  return { order, hidden };
}

export function moveColumn(prefs: ColumnPrefs, key: string, direction: 'up' | 'down'): ColumnPrefs {
  const index = prefs.order.indexOf(key);
  const target = direction === 'up' ? index - 1 : index + 1;
  if (index === -1 || target < 0 || target >= prefs.order.length) return prefs;
  const order = [...prefs.order];
  [order[index], order[target]] = [order[target], order[index]];
  return { ...prefs, order };
}

export function toggleColumnHidden(prefs: ColumnPrefs, key: string): ColumnPrefs {
  if (!(key in COLUMN_BY_KEY)) return prefs;
  const hidden = prefs.hidden.includes(key) ? prefs.hidden.filter((k) => k !== key) : [...prefs.hidden, key];
  return { ...prefs, hidden };
}

/** The columns the table actually renders: ordered, visible, action column pinned last. */
export function resolveVisibleColumns(prefs: ColumnPrefs): TableColumn[] {
  const sane = sanitizeColumnPrefs(prefs);
  const data = sane.order.filter((k) => !sane.hidden.includes(k)).map((k) => COLUMN_BY_KEY[k]);
  return [...data, ACTION_COLUMN];
}

/**
 * Desktop flex-fill: when the viewport offers more room than the columns'
 * natural widths, distribute the surplus to flexWeight columns (falling back
 * to all data columns equally) so a full-width table actually uses its width.
 */
export function resolveColumnWidths(columns: TableColumn[], availableBodyWidth: number): Map<string, number> {
  const natural = columns.reduce((sum, c) => sum + c.width, 0);
  const widths = new Map(columns.map((c) => [c.key, c.width]));
  const surplus = availableBodyWidth - natural;
  if (surplus <= 0) return widths;
  const flexible = columns.filter((c) => (c.flexWeight ?? 0) > 0 && c.key !== 'action');
  const recipients = flexible.length > 0 ? flexible : columns.filter((c) => c.key !== 'action');
  const totalWeight = recipients.reduce((sum, c) => sum + (c.flexWeight ?? 1), 0);
  for (const column of recipients) {
    widths.set(column.key, column.width + (surplus * (column.flexWeight ?? 1)) / totalWeight);
  }
  return widths;
}
