export function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return '?';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[words.length - 1][0]).toUpperCase();
}

export function formatDealValue(usd: number | null): string {
  if (usd === null) return '—';
  if (usd >= 1000) return `$${Math.round(usd / 1000)}k`;
  return `$${usd}`;
}

const DATE_FORMATTER = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
const SHORT_DATE_FORMATTER = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' });

export function formatDate(iso: string | null): string {
  if (!iso) return '—';
  return DATE_FORMATTER.format(new Date(iso));
}

export function formatShortDate(iso: string | null): string {
  if (!iso) return '—';
  return SHORT_DATE_FORMATTER.format(new Date(iso));
}

const COMBINING_DIACRITICS = /[̀-ͯ]/g;

/** A-Z index key for a name: first letter, uppercased, diacritics stripped; "#" for anything else. */
export function alphaKey(name: string): string {
  const first = name.trim().normalize('NFD').replace(COMBINING_DIACRITICS, '').charAt(0).toUpperCase();
  return /[A-Z]/.test(first) ? first : '#';
}
