/**
 * CRM data contract, version 1.
 *
 * This file is the integration surface between the CRM app and any backend.
 * A backend integrates by serving `GET <url>` returning `ContactsResponseV1`
 * as JSON. The app validates every response against this schema and treats a
 * mismatch as an error state — never as renderable data.
 *
 * Versioning rule: any breaking change to this shape requires bumping
 * `CONTRACT_VERSION`, and the app only accepts responses whose
 * `contractVersion` matches. Additive optional fields are non-breaking.
 *
 * (c) 2026 Miriam Teller — https://miriamrteller.com
 */
import { z } from 'zod';

import type { Channel, Contact, Stage } from '../types/contact';

export const CONTRACT_VERSION = 1 as const;

export const stageSchemaV1 = z.enum(['New', 'Contacted', 'Qualified', 'Proposal', 'Won', 'Lost']) satisfies z.ZodType<Stage>;

export const channelSchemaV1 = z.enum(['Email', 'Website', 'WhatsApp', 'LinkedIn', 'Instagram']) satisfies z.ZodType<Channel>;

/**
 * Exactly the app's Contact model. Nullable fields are rendered as "—" by the
 * app — a backend that cannot source a field MUST send null, never a
 * fabricated value or empty string.
 */
export const contactSchemaV1 = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  company: z.string().nullable(),
  title: z.string().nullable(),
  email: z.string().nullable(),
  phone: z.string().nullable(),
  stage: stageSchemaV1,
  channel: channelSchemaV1,
  dealValueUsd: z.number().nullable(),
  lastContactedAt: z.string().nullable(),
  nextFollowUpAt: z.string().nullable(),
  previousClient: z.boolean(),
  marketingConsent: z.boolean(),
  owner: z.string(),
  note: z.string().nullable(),
  lastCommunicationNote: z.string().nullable(),
  lastProductPurchased: z.string().nullable(),
  lastProductInquired: z.string().nullable(),
}) satisfies z.ZodType<Contact>;

export const contactsResponseSchemaV1 = z.object({
  contractVersion: z.literal(CONTRACT_VERSION),
  contacts: z.array(contactSchemaV1),
});

export type ContactV1 = z.infer<typeof contactSchemaV1>;
export type ContactsResponseV1 = z.infer<typeof contactsResponseSchemaV1>;
