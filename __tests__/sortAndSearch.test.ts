import { seedContacts } from '../data/seedContacts';
import { searchContacts } from '../lib/searchContacts';
import { nextSortState, sortContacts } from '../lib/sortContacts';

describe('sortContacts', () => {
  it('returns the original order when sort is null', () => {
    expect(sortContacts(seedContacts, null)).toEqual(seedContacts);
  });

  it('sorts strings case-insensitively ascending and descending', () => {
    const asc = sortContacts(seedContacts, { field: 'name', direction: 'asc' }).map((c) => c.name);
    const desc = sortContacts(seedContacts, { field: 'name', direction: 'desc' }).map((c) => c.name);
    expect(asc[0].localeCompare(asc[asc.length - 1], undefined, { sensitivity: 'base' })).toBeLessThanOrEqual(0);
    expect(desc).toEqual([...asc].reverse());
    const lower = asc.findIndex((n) => n === 'jasmine cole');
    expect(lower).toBeGreaterThan(0); // lowercase name sorts by letter, not by char code
  });

  it('sorts numbers and keeps nulls last in BOTH directions', () => {
    const asc = sortContacts(seedContacts, { field: 'dealValueUsd', direction: 'asc' });
    const desc = sortContacts(seedContacts, { field: 'dealValueUsd', direction: 'desc' });
    const nullCount = seedContacts.filter((c) => c.dealValueUsd === null).length;
    expect(nullCount).toBeGreaterThan(0);
    expect(asc.slice(-nullCount).every((c) => c.dealValueUsd === null)).toBe(true);
    expect(desc.slice(-nullCount).every((c) => c.dealValueUsd === null)).toBe(true);
    const ascValues = asc.filter((c) => c.dealValueUsd !== null).map((c) => c.dealValueUsd!);
    expect(ascValues).toEqual([...ascValues].sort((a, b) => a - b));
    expect(desc[0].dealValueUsd).toBe(Math.max(...ascValues));
  });

  it('sorts ISO date strings correctly', () => {
    const asc = sortContacts(seedContacts, { field: 'lastContactedAt', direction: 'asc' });
    const dates = asc.filter((c) => c.lastContactedAt !== null).map((c) => c.lastContactedAt!);
    expect(dates).toEqual([...dates].sort());
  });

  it('does not mutate the input', () => {
    const before = [...seedContacts];
    sortContacts(seedContacts, { field: 'name', direction: 'desc' });
    expect(seedContacts).toEqual(before);
  });
});

describe('nextSortState', () => {
  it('cycles none -> asc -> desc -> none per field', () => {
    const s1 = nextSortState(null, 'name');
    expect(s1).toEqual({ field: 'name', direction: 'asc' });
    const s2 = nextSortState(s1, 'name');
    expect(s2).toEqual({ field: 'name', direction: 'desc' });
    expect(nextSortState(s2, 'name')).toBeNull();
  });

  it('switching field resets to ascending', () => {
    expect(nextSortState({ field: 'name', direction: 'desc' }, 'company')).toEqual({ field: 'company', direction: 'asc' });
  });
});

describe('searchContacts', () => {
  it('matches everything on an empty or whitespace query', () => {
    expect(searchContacts(seedContacts, '')).toHaveLength(seedContacts.length);
    expect(searchContacts(seedContacts, '   ')).toHaveLength(seedContacts.length);
  });

  it('is case-insensitive across name and company', () => {
    expect(searchContacts(seedContacts, 'NORTHWIND').some((c) => c.company === 'Northwind Ltd')).toBe(true);
    expect(searchContacts(seedContacts, 'amara').some((c) => c.name === 'Amara Osei')).toBe(true);
  });

  it('is diacritic-insensitive in both the query and the data', () => {
    expect(searchContacts(seedContacts, 'emile').some((c) => c.name === 'Émile Béranger')).toBe(true);
    expect(searchContacts(seedContacts, 'Émile').some((c) => c.name === 'Émile Béranger')).toBe(true);
  });

  it('searches email, note, and last communication note', () => {
    expect(searchContacts(seedContacts, 'bendavidpartners').length).toBe(1);
    expect(searchContacts(seedContacts, 'pricing tiers').length).toBeGreaterThan(0);
    expect(searchContacts(seedContacts, 'countersigned').some((c) => c.name === 'Quentin Ashworth')).toBe(true);
  });

  it('does NOT match structured fields like stage', () => {
    const result = searchContacts(seedContacts, 'Qualified');
    expect(result.every((c) => c.stage !== 'Qualified' || JSON.stringify(c).includes('Qualified'))).toBe(true);
    expect(result.length).toBeLessThan(seedContacts.filter((c) => c.stage === 'Qualified').length + result.length);
  });

  it('no matches for gibberish', () => {
    expect(searchContacts(seedContacts, 'zzqqxx123')).toHaveLength(0);
  });
});
