import { describe, expect, it } from 'vitest';
import {
  parseThemeChoice,
  resolveTheme,
  THEME_CHOICES,
  THEME_SCRIPT,
  THEME_STORAGE_KEY,
} from './theme';

/** Runs the head script against a fake browser and returns the theme it set. */
function runScript(stored: string | null | Error, systemDark: boolean): string | undefined {
  let theme: string | undefined;
  const localStorage = {
    getItem: (key: string) => {
      if (stored instanceof Error) throw stored;
      return key === THEME_STORAGE_KEY ? stored : null;
    },
  };
  const window = { matchMedia: () => ({ matches: systemDark }) };
  const document = {
    documentElement: { setAttribute: (_: string, value: string) => (theme = value) },
  };
  new Function('localStorage', 'window', 'document', THEME_SCRIPT)(localStorage, window, document);
  return theme;
}

describe('theme', () => {
  it('should follow the system until the learner chooses', () => {
    expect(resolveTheme('system', true)).toBe('dark');
    expect(resolveTheme('system', false)).toBe('light');
    expect(resolveTheme('light', true)).toBe('light');
    expect(resolveTheme('dark', false)).toBe('dark');
  });

  it('should treat a missing or unknown stored value as system', () => {
    expect(parseThemeChoice(null)).toBe('system');
    expect(parseThemeChoice('sepia')).toBe('system');
    expect(parseThemeChoice('dark')).toBe('dark');
  });

  it('should set the same theme before the first paint as the app does later', () => {
    for (const stored of [...THEME_CHOICES, null, 'junk']) {
      for (const systemDark of [true, false]) {
        expect(runScript(stored, systemDark)).toBe(
          resolveTheme(parseThemeChoice(stored), systemDark),
        );
      }
    }
  });

  it('should still follow the system when storage is blocked', () => {
    expect(runScript(new Error('blocked'), true)).toBe('dark');
  });
});
