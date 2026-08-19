/**
 * The app's single data seam. Screens only ever see `ContactsProvider`;
 * where contacts come from is decided here, at build time, by env config:
 *
 *   EXPO_PUBLIC_DATA_PROVIDER=remote   -> remoteProvider (contract endpoint)
 *   anything else / unset              -> demoProvider   (bundled seed data)
 *
 * (c) 2026 Miriam Teller — https://miriamrteller.com
 */
import { contactsResponseSchemaV1, DEFAULT_CURRENCY } from '../contracts/contact.v1';
import { seedContacts } from '../data/seedContacts';
import type { Contact } from '../types/contact';

export interface ContactsResult {
  contacts: Contact[];
  /** ISO 4217 code covering every dealValue in this result. */
  currency: string;
}

export interface ContactsProvider {
  fetchContacts(): Promise<ContactsResult>;
}

export type ProviderErrorKind = 'config' | 'network' | 'auth' | 'contract';

export class ProviderError extends Error {
  constructor(
    public readonly kind: ProviderErrorKind,
    message: string
  ) {
    super(message);
    this.name = 'ProviderError';
  }
}

/** Bundled seed data behind a small artificial delay, so loading states stay honest. */
export const demoProvider: ContactsProvider = {
  fetchContacts: () =>
    new Promise((resolve) => {
      setTimeout(() => resolve({ contacts: seedContacts, currency: DEFAULT_CURRENCY }), 400);
    }),
};

/** Fetches the versioned contract endpoint and refuses anything that doesn't validate. */
export function createRemoteProvider(url: string, bearerToken?: string): ContactsProvider {
  return {
    async fetchContacts() {
      let response: Response;
      try {
        response = await fetch(url, {
          headers: bearerToken ? { Authorization: `Bearer ${bearerToken}` } : undefined,
        });
      } catch (err) {
        throw new ProviderError('network', `Could not reach ${url}: ${err instanceof Error ? err.message : String(err)}`);
      }
      if (response.status === 401 || response.status === 403) {
        throw new ProviderError('auth', `Endpoint rejected credentials (HTTP ${response.status})`);
      }
      if (!response.ok) {
        throw new ProviderError('network', `Endpoint returned HTTP ${response.status}`);
      }
      let body: unknown;
      try {
        body = await response.json();
      } catch {
        throw new ProviderError('contract', 'Endpoint response is not valid JSON');
      }
      const parsed = contactsResponseSchemaV1.safeParse(body);
      if (!parsed.success) {
        throw new ProviderError('contract', `Response does not match contract v1: ${parsed.error.issues[0]?.message ?? 'unknown issue'}`);
      }
      return { contacts: parsed.data.contacts, currency: parsed.data.currency ?? DEFAULT_CURRENCY };
    },
  };
}

export interface ProviderConfig {
  provider?: string;
  url?: string;
  token?: string;
}

/** Pure selection logic, unit-tested; the env-bound instance below feeds the app. */
export function selectProvider(config: ProviderConfig): ContactsProvider {
  if (config.provider === 'remote') {
    if (!config.url) {
      throw new ProviderError('config', 'EXPO_PUBLIC_DATA_PROVIDER=remote requires EXPO_PUBLIC_CONTACTS_URL');
    }
    return createRemoteProvider(config.url, config.token);
  }
  return demoProvider;
}

// Expo inlines process.env.EXPO_PUBLIC_* at build time only when referenced
// as static member expressions — keep these three lines exactly this shape.
const ENV_PROVIDER = process.env.EXPO_PUBLIC_DATA_PROVIDER;
const ENV_URL = process.env.EXPO_PUBLIC_CONTACTS_URL;
const ENV_TOKEN = process.env.EXPO_PUBLIC_CONTACTS_TOKEN;

/** True when the build runs on bundled demo data. Dev-only affordances (state simulator, demo currency picker) render ONLY in this mode — never in a remote/integrated build. */
export const IS_DEMO_DATA = ENV_PROVIDER !== 'remote';

export const contactsProvider: ContactsProvider = selectProvider({
  provider: ENV_PROVIDER,
  url: ENV_URL,
  token: ENV_TOKEN,
});
