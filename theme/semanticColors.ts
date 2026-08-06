import type { Channel, Stage } from '../types/contact';
import type { ThemeTokens } from './tokens';

// Pipeline stage -> the semantic token carrying its accent color. New is
// neutral (no stage color yet); Won/Lost reuse the success/error roles;
// Proposal reuses warning (traffic-light convention); Qualified gets the
// bespoke `qualified` role since it doesn't map to a generic M3 role.
const STAGE_TOKEN: Record<Stage, keyof ThemeTokens> = {
  New: 'onSurfaceVariant',
  Contacted: 'primary',
  Qualified: 'qualified',
  Proposal: 'warning',
  Won: 'success',
  Lost: 'error',
};

export function stageColor(tokens: ThemeTokens, stage: Stage): string {
  return tokens[STAGE_TOKEN[stage]];
}

const CHANNEL_TOKEN: Record<Channel, keyof ThemeTokens> = {
  Email: 'channelEmail',
  Website: 'channelWebsite',
  WhatsApp: 'channelWhatsapp',
  LinkedIn: 'channelLinkedin',
  Instagram: 'channelInstagram',
};

export function channelColor(tokens: ThemeTokens, channel: Channel): string {
  return tokens[CHANNEL_TOKEN[channel]];
}
