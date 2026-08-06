import { resolveColorScheme } from '../theme/resolveColorScheme';
import { theme } from '../theme/tokens';

describe('resolveColorScheme', () => {
  it('prefers an explicit override over the system scheme', () => {
    expect(resolveColorScheme('light', 'dark')).toBe('dark');
    expect(resolveColorScheme('dark', 'light')).toBe('light');
  });

  it('follows the system scheme when there is no override', () => {
    expect(resolveColorScheme('dark', null)).toBe('dark');
    expect(resolveColorScheme('light', null)).toBe('light');
  });

  it('defaults to light when the system scheme is unknown', () => {
    expect(resolveColorScheme(null, null)).toBe('light');
    expect(resolveColorScheme(undefined, null)).toBe('light');
  });
});

describe('theme tokens', () => {
  it('defines the exact same set of semantic roles in light and dark', () => {
    expect(Object.keys(theme.dark).sort()).toEqual(Object.keys(theme.light).sort());
  });

  it('resolves every token to a non-empty color string for both modes', () => {
    for (const mode of ['light', 'dark'] as const) {
      for (const [key, value] of Object.entries(theme[mode])) {
        expect(typeof value).toBe('string');
        expect(value.length).toBeGreaterThan(0);
      }
    }
  });
});
