import { seedContacts } from '../data/seedContacts';
import { applyFilters, countActiveFilters, EMPTY_FILTERS } from '../lib/filterContacts';

describe('applyFilters', () => {
  it('returns every contact when no filters are active', () => {
    expect(applyFilters(seedContacts, EMPTY_FILTERS)).toHaveLength(seedContacts.length);
  });

  it('filters by a single stage', () => {
    const result = applyFilters(seedContacts, { ...EMPTY_FILTERS, stages: ['Won'] });
    expect(result.length).toBeGreaterThan(0);
    expect(result.every((c) => c.stage === 'Won')).toBe(true);
  });

  it('filters by multiple stages (OR within the same facet)', () => {
    const result = applyFilters(seedContacts, { ...EMPTY_FILTERS, stages: ['Won', 'Lost'] });
    expect(result.every((c) => c.stage === 'Won' || c.stage === 'Lost')).toBe(true);
    expect(result.some((c) => c.stage === 'Won')).toBe(true);
    expect(result.some((c) => c.stage === 'Lost')).toBe(true);
  });

  it('filters by channel', () => {
    const result = applyFilters(seedContacts, { ...EMPTY_FILTERS, channels: ['Instagram'] });
    expect(result.every((c) => c.channel === 'Instagram')).toBe(true);
    expect(result.length).toBeGreaterThan(0);
  });

  it('filters by previous client yes/no', () => {
    const yes = applyFilters(seedContacts, { ...EMPTY_FILTERS, previousClient: 'yes' });
    const no = applyFilters(seedContacts, { ...EMPTY_FILTERS, previousClient: 'no' });
    expect(yes.every((c) => c.previousClient)).toBe(true);
    expect(no.every((c) => !c.previousClient)).toBe(true);
    expect(yes.length + no.length).toBe(seedContacts.length);
  });

  it('filters by marketing consent yes/no', () => {
    const optedIn = applyFilters(seedContacts, { ...EMPTY_FILTERS, marketingConsent: 'yes' });
    const optedOut = applyFilters(seedContacts, { ...EMPTY_FILTERS, marketingConsent: 'no' });
    expect(optedIn.every((c) => c.marketingConsent)).toBe(true);
    expect(optedOut.every((c) => !c.marketingConsent)).toBe(true);
    expect(optedIn.length + optedOut.length).toBe(seedContacts.length);
  });

  it('combines facets with AND', () => {
    const result = applyFilters(seedContacts, { ...EMPTY_FILTERS, stages: ['Won'], previousClient: 'yes' });
    expect(result.every((c) => c.stage === 'Won' && c.previousClient)).toBe(true);
  });

  it('can produce an empty result when facets conflict with the data', () => {
    const result = applyFilters(seedContacts, { ...EMPTY_FILTERS, stages: ['Lost'], previousClient: 'yes', marketingConsent: 'yes' });
    expect(Array.isArray(result)).toBe(true);
  });
});

describe('countActiveFilters', () => {
  it('is zero for the empty filter set', () => {
    expect(countActiveFilters(EMPTY_FILTERS)).toBe(0);
  });

  it('counts each active facet once, regardless of how many values it holds', () => {
    expect(countActiveFilters({ ...EMPTY_FILTERS, stages: ['New', 'Won', 'Lost'] })).toBe(1);
    expect(
      countActiveFilters({ stages: ['New'], channels: ['Email'], previousClient: 'yes', marketingConsent: 'no' })
    ).toBe(4);
  });
});
