import {
  DEFAULT_COLUMN_PREFS,
  moveColumn,
  resolveColumnWidths,
  resolveVisibleColumns,
  sanitizeColumnPrefs,
  toggleColumnHidden,
} from '../lib/columnPrefs';
import { DEFAULT_COLUMN_ORDER, TABLE_COLUMNS } from '../lib/tableColumns';

describe('sanitizeColumnPrefs', () => {
  it('returns defaults for garbage input', () => {
    expect(sanitizeColumnPrefs(null)).toEqual(DEFAULT_COLUMN_PREFS);
    expect(sanitizeColumnPrefs('nonsense')).toEqual(DEFAULT_COLUMN_PREFS);
    expect(sanitizeColumnPrefs({ order: 'not-an-array', hidden: 42 })).toEqual(DEFAULT_COLUMN_PREFS);
  });

  it('drops unknown keys and appends columns added after prefs were saved', () => {
    const stale = { order: ['note', 'removedColumn', 'company'], hidden: ['stage', 'ghost'] };
    const sane = sanitizeColumnPrefs(stale);
    expect(sane.order.slice(0, 2)).toEqual(['note', 'company']);
    expect(new Set(sane.order)).toEqual(new Set(DEFAULT_COLUMN_ORDER));
    expect(sane.hidden).toEqual(['stage']);
  });
});

describe('moveColumn', () => {
  it('swaps with the neighbour and clamps at the edges', () => {
    const first = DEFAULT_COLUMN_ORDER[0];
    const second = DEFAULT_COLUMN_ORDER[1];
    const moved = moveColumn(DEFAULT_COLUMN_PREFS, second, 'up');
    expect(moved.order[0]).toBe(second);
    expect(moved.order[1]).toBe(first);
    expect(moveColumn(DEFAULT_COLUMN_PREFS, first, 'up')).toBe(DEFAULT_COLUMN_PREFS);
    const last = DEFAULT_COLUMN_ORDER[DEFAULT_COLUMN_ORDER.length - 1];
    expect(moveColumn(DEFAULT_COLUMN_PREFS, last, 'down')).toBe(DEFAULT_COLUMN_PREFS);
  });
});

describe('toggleColumnHidden', () => {
  it('hides and unhides known columns, ignores unknown keys', () => {
    const hidden = toggleColumnHidden(DEFAULT_COLUMN_PREFS, 'owner');
    expect(hidden.hidden).toContain('owner');
    expect(toggleColumnHidden(hidden, 'owner').hidden).not.toContain('owner');
    expect(toggleColumnHidden(DEFAULT_COLUMN_PREFS, 'nope')).toBe(DEFAULT_COLUMN_PREFS);
  });
});

describe('resolveVisibleColumns', () => {
  it('applies order and hidden, and always pins the action column last', () => {
    const prefs = toggleColumnHidden(moveColumn(DEFAULT_COLUMN_PREFS, 'note', 'up'), 'company');
    const columns = resolveVisibleColumns(prefs);
    const keys = columns.map((c) => c.key);
    expect(keys).not.toContain('company');
    expect(keys[keys.length - 1]).toBe('action');
    expect(keys.indexOf('note')).toBeLessThan(keys.indexOf('owner'));
  });
});

describe('resolveColumnWidths', () => {
  const columns = resolveVisibleColumns(DEFAULT_COLUMN_PREFS);
  const natural = columns.reduce((sum, c) => sum + c.width, 0);

  it('keeps natural widths when there is no surplus', () => {
    const widths = resolveColumnWidths(columns, natural - 100);
    for (const c of columns) expect(widths.get(c.key)).toBe(c.width);
  });

  it('distributes surplus to flexWeight columns so the total fills the space exactly', () => {
    const available = natural + 600;
    const widths = resolveColumnWidths(columns, available);
    const total = columns.reduce((sum, c) => sum + widths.get(c.key)!, 0);
    expect(total).toBeCloseTo(available, 5);
    const note = TABLE_COLUMNS.find((c) => c.key === 'note')!;
    const comm = TABLE_COLUMNS.find((c) => c.key === 'lastCommNote')!;
    expect(widths.get('note')!).toBeCloseTo(note.width + 600 * (3 / 5), 5);
    expect(widths.get('lastCommNote')!).toBeCloseTo(comm.width + 600 * (2 / 5), 5);
    expect(widths.get('company')).toBe(130); // non-flex column untouched
    expect(widths.get('action')).toBe(44); // action column never grows
  });

  it('falls back to all data columns when no flex column is visible', () => {
    const noFlex = columns.filter((c) => !c.flexWeight);
    const widths = resolveColumnWidths(noFlex, noFlex.reduce((s, c) => s + c.width, 0) + 100);
    const grew = noFlex.filter((c) => c.key !== 'action' && widths.get(c.key)! > c.width);
    expect(grew.length).toBe(noFlex.length - 1);
    expect(widths.get('action')).toBe(44);
  });
});
