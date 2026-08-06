import type { ColorScheme } from './tokens';

/** Pure resolution: an explicit override always wins, otherwise follow the system, defaulting to light. */
export function resolveColorScheme(
  systemScheme: string | null | undefined,
  override: ColorScheme | null
): ColorScheme {
  if (override) return override;
  return systemScheme === 'dark' ? 'dark' : 'light';
}
