import { seedContacts } from '../data/seedContacts';
import { groupAlphabetically, groupContacts } from '../lib/groupContacts';

describe('groupContacts', () => {
  it('groups by stage, only including stages with contacts, in pipeline order', () => {
    const groups = groupContacts(seedContacts, 'stage');
    const pipelineOrder = ['New', 'Contacted', 'Qualified', 'Proposal', 'Won', 'Lost'];
    const keys = groups.map((g) => g.key);
    expect(keys).toEqual([...keys].sort((a, b) => pipelineOrder.indexOf(a) - pipelineOrder.indexOf(b)));
    expect(groups.every((g) => g.data.length > 0)).toBe(true);
    expect(groups.every((g) => g.data.every((c) => c.stage === g.key))).toBe(true);
  });

  it('groups by company, alphabetically, using "No company" for nulls', () => {
    const groups = groupContacts(seedContacts, 'company');
    const labels = groups.map((g) => g.label);
    expect(labels).toEqual([...labels].sort((a, b) => a.localeCompare(b)));
    expect(labels).toContain('No company');
  });

  it('buckets by last-contacted recency relative to a fixed "now"', () => {
    const now = new Date('2026-08-06T12:00:00.000Z');
    const contacts = [
      { ...seedContacts[0], lastContactedAt: now.toISOString() },
      { ...seedContacts[0], id: 'x', lastContactedAt: null },
    ];
    const groups = groupContacts(contacts, 'lastContacted', now);
    const byKey = Object.fromEntries(groups.map((g) => [g.key, g.data.length]));
    expect(byKey.today).toBe(1);
    expect(byKey.never).toBe(1);
  });

  it('every contact appears in exactly one group, regardless of mode', () => {
    for (const mode of ['stage', 'company', 'lastContacted'] as const) {
      const total = groupContacts(seedContacts, mode).reduce((sum, g) => sum + g.data.length, 0);
      expect(total).toBe(seedContacts.length);
    }
  });
});

describe('groupAlphabetically', () => {
  it('buckets a non-letter leading character under "#"', () => {
    const sections = groupAlphabetically(seedContacts);
    const hash = sections.find((s) => s.key === '#');
    expect(hash).toBeDefined();
    expect(hash!.data.some((c) => c.name === '3Bridges Collective')).toBe(true);
  });

  it('is case-insensitive on the leading letter', () => {
    const sections = groupAlphabetically(seedContacts);
    const j = sections.find((s) => s.key === 'J');
    expect(j).toBeDefined();
    expect(j!.data.some((c) => c.name === 'jasmine cole')).toBe(true);
  });

  it('sorts names within each section', () => {
    for (const section of groupAlphabetically(seedContacts)) {
      const names = section.data.map((c) => c.name);
      expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)));
    }
  });
});
