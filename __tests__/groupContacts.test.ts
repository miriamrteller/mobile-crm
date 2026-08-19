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

  it('groups by company alphabetically, with the "No company" group forced last', () => {
    const groups = groupContacts(seedContacts, 'company');
    const labels = groups.map((g) => g.label);
    expect(labels[labels.length - 1]).toBe('No company');
    const named = labels.slice(0, -1);
    expect(named).toEqual([...named].sort((a, b) => a.localeCompare(b)));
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
    for (const mode of ['stage', 'company', 'lastContacted', 'nextFollowUp', 'channel', 'productPurchased'] as const) {
      const total = groupContacts(seedContacts, mode).reduce((sum, g) => sum + g.data.length, 0);
      expect(total).toBe(seedContacts.length);
    }
  });

  it('buckets next follow-ups into overdue/today/week/later/none, in triage order', () => {
    const now = new Date('2026-08-19T12:00:00.000Z');
    const base = seedContacts[0];
    const contacts = [
      { ...base, id: 'a', nextFollowUpAt: '2026-08-10T09:00:00.000Z' },
      { ...base, id: 'b', nextFollowUpAt: '2026-08-19T18:00:00.000Z' },
      { ...base, id: 'c', nextFollowUpAt: '2026-08-24T09:00:00.000Z' },
      { ...base, id: 'd', nextFollowUpAt: '2026-10-01T09:00:00.000Z' },
      { ...base, id: 'e', nextFollowUpAt: null },
    ];
    const groups = groupContacts(contacts, 'nextFollowUp', now);
    expect(groups.map((g) => g.key)).toEqual(['overdue', 'today', 'week', 'later', 'none']);
    expect(groups.map((g) => g.data[0].id)).toEqual(['a', 'b', 'c', 'd', 'e']);
  });

  it('groups by channel in fixed channel order, only non-empty groups', () => {
    const groups = groupContacts(seedContacts, 'channel');
    expect(groups.every((g) => g.data.every((c) => c.channel === g.key))).toBe(true);
    const order = ['Email', 'Website', 'WhatsApp', 'LinkedIn', 'Instagram'];
    expect(groups.map((g) => g.key)).toEqual(order.filter((ch) => groups.some((g) => g.key === ch)));
  });

  it('groups by product purchased alphabetically with the null group forced last', () => {
    const groups = groupContacts(seedContacts, 'productPurchased');
    const labels = groups.map((g) => g.label);
    expect(labels[labels.length - 1]).toBe('No purchase yet');
    const named = labels.slice(0, -1);
    expect(named).toEqual([...named].sort((a, b) => a.localeCompare(b)));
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
