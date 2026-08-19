import fixture from '../contracts/fixtures/contacts.v1.json';
import { contactsResponseSchemaV1 } from '../contracts/contact.v1';
import {
  createRemoteProvider,
  demoProvider,
  ProviderError,
  selectProvider,
} from '../lib/contactsProvider';
import { seedContacts } from '../data/seedContacts';

describe('selectProvider', () => {
  it('defaults to the demo provider when nothing is configured', () => {
    expect(selectProvider({})).toBe(demoProvider);
    expect(selectProvider({ provider: 'demo' })).toBe(demoProvider);
    expect(selectProvider({ provider: 'something-else' })).toBe(demoProvider);
  });

  it('returns a remote provider when configured with a url', () => {
    const provider = selectProvider({ provider: 'remote', url: 'https://example.com/contacts' });
    expect(provider).not.toBe(demoProvider);
    expect(typeof provider.fetchContacts).toBe('function');
  });

  it('fails fast when remote is selected without a url', () => {
    expect(() => selectProvider({ provider: 'remote' })).toThrow(ProviderError);
    try {
      selectProvider({ provider: 'remote' });
    } catch (err) {
      expect((err as ProviderError).kind).toBe('config');
    }
  });
});

describe('demoProvider', () => {
  it('resolves the full seed dataset in USD', async () => {
    const result = await demoProvider.fetchContacts();
    expect(result.contacts).toHaveLength(seedContacts.length);
    expect(result.currency).toBe('USD');
  });
});

describe('golden fixture', () => {
  it('validates against contract v1', () => {
    expect(contactsResponseSchemaV1.safeParse(fixture).success).toBe(true);
  });
});

describe('createRemoteProvider', () => {
  const url = 'https://example.com/contacts';
  const originalFetch = globalThis.fetch;

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  function mockFetch(impl: () => Promise<Partial<Response>>) {
    globalThis.fetch = jest.fn(impl) as unknown as typeof fetch;
  }

  it('returns contacts and the envelope currency, sending the bearer token', async () => {
    mockFetch(async () => ({
      ok: true,
      status: 200,
      json: async () => fixture,
    }));
    const result = await createRemoteProvider(url, 'secret-token').fetchContacts();
    expect(result.contacts).toHaveLength(fixture.contacts.length);
    expect(result.currency).toBe('ILS');
    expect(globalThis.fetch).toHaveBeenCalledWith(url, {
      headers: { Authorization: 'Bearer secret-token' },
    });
  });

  it('defaults to USD when the envelope omits currency', async () => {
    mockFetch(async () => ({
      ok: true,
      status: 200,
      json: async () => ({ contractVersion: 1, contacts: fixture.contacts }),
    }));
    const result = await createRemoteProvider(url).fetchContacts();
    expect(result.currency).toBe('USD');
  });

  it('rejects with kind=contract on a malformed currency code', async () => {
    mockFetch(async () => ({
      ok: true,
      status: 200,
      json: async () => ({ ...fixture, currency: 'shekels' }),
    }));
    await expect(createRemoteProvider(url).fetchContacts()).rejects.toMatchObject({ kind: 'contract' });
  });

  it('rejects with kind=auth on 401', async () => {
    mockFetch(async () => ({ ok: false, status: 401, json: async () => ({}) }));
    await expect(createRemoteProvider(url).fetchContacts()).rejects.toMatchObject({ kind: 'auth' });
  });

  it('rejects with kind=network on 500', async () => {
    mockFetch(async () => ({ ok: false, status: 500, json: async () => ({}) }));
    await expect(createRemoteProvider(url).fetchContacts()).rejects.toMatchObject({ kind: 'network' });
  });

  it('rejects with kind=network when fetch itself fails', async () => {
    globalThis.fetch = jest.fn(async () => {
      throw new Error('ECONNREFUSED');
    }) as unknown as typeof fetch;
    await expect(createRemoteProvider(url).fetchContacts()).rejects.toMatchObject({ kind: 'network' });
  });

  it('rejects with kind=contract on a payload that does not match the schema', async () => {
    mockFetch(async () => ({
      ok: true,
      status: 200,
      json: async () => ({ contractVersion: 1, contacts: [{ id: 'x', name: 'No Stage' }] }),
    }));
    await expect(createRemoteProvider(url).fetchContacts()).rejects.toMatchObject({ kind: 'contract' });
  });

  it('rejects with kind=contract on a wrong contract version', async () => {
    mockFetch(async () => ({
      ok: true,
      status: 200,
      json: async () => ({ ...fixture, contractVersion: 2 }),
    }));
    await expect(createRemoteProvider(url).fetchContacts()).rejects.toMatchObject({ kind: 'contract' });
  });
});
