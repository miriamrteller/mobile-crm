export type Stage = 'New' | 'Contacted' | 'Qualified' | 'Proposal' | 'Won' | 'Lost';

export type Channel = 'Email' | 'Website' | 'WhatsApp' | 'LinkedIn' | 'Instagram';

export interface Contact {
  id: string;
  name: string;
  company: string | null;
  title: string | null;
  email: string | null;
  phone: string | null;
  stage: Stage;
  channel: Channel;
  dealValueUsd: number | null;
  lastContactedAt: string | null;
  nextFollowUpAt: string | null;
  previousClient: boolean;
  marketingConsent: boolean;
  owner: string;
  note: string | null;
  /** What the most recent touchpoint said — distinct from `note`, which is a pinned free-form note. */
  lastCommunicationNote: string | null;
  lastProductPurchased: string | null;
  lastProductInquired: string | null;
}
