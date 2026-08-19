export function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return '?';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[words.length - 1][0]).toUpperCase();
}

/** Compact currency display via Intl — never a hardcoded symbol ("$31K", "‏₪31K", "€31K"…). */
export function formatDealValue(amount: number | null, currency: string = 'USD'): string {
  if (amount === null) return '—';
  try {
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency,
      notation: 'compact',
      maximumFractionDigits: 1,
    }).format(amount);
  } catch {
    // Unknown currency code from a misbehaving backend — degrade, don't crash.
    return `${amount} ${currency}`;
  }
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
