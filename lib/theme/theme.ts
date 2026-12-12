/**
 * Light / Dark / System. The choice is a preference of this device, so it lives in localStorage:
 * it has to be readable before the first paint, also on public pages that never sign anyone in.
 */
export const THEME_CHOICES = ['light', 'dark', 'system'] as const;
export type ThemeChoice = (typeof THEME_CHOICES)[number];
export type Theme = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'kotolumi.theme';
export const DARK_QUERY = '(prefers-color-scheme: dark)';
/** Browser chrome colour (meta theme-color): the brand in light, the app background in dark. */
export const THEME_COLORS: Record<Theme, string> = { light: '#1ca0b1', dark: '#0b1220' };

export function parseThemeChoice(raw: unknown): ThemeChoice {
  return THEME_CHOICES.find((c) => c === raw) ?? 'system';
}

export function resolveTheme(choice: ThemeChoice, systemDark: boolean): Theme {
  if (choice !== 'system') return choice;
  return systemDark ? 'dark' : 'light';
}

/**
 * Runs in <head> before the first paint, so it cannot import anything: it repeats
 * `resolveTheme` in plain JavaScript (kept honest by theme.test.ts).
 */
export const THEME_SCRIPT = `(function(){var c;try{c=localStorage.getItem('${THEME_STORAGE_KEY}')}catch(e){}var d=c==='dark'||(c!=='light'&&window.matchMedia('${DARK_QUERY}').matches);document.documentElement.setAttribute('data-theme',d?'dark':'light')})()`;

/** Used when storage is unavailable (private mode): the choice then lasts until reload. */
let memory: ThemeChoice = 'system';
const listeners = new Set<() => void>();

export function readThemeChoice(): ThemeChoice {
  try {
    return parseThemeChoice(localStorage.getItem(THEME_STORAGE_KEY));
  } catch {
    return memory;
  }
}

export function applyTheme(choice: ThemeChoice = readThemeChoice()): void {
  const theme = resolveTheme(choice, window.matchMedia(DARK_QUERY).matches);
  document.documentElement.setAttribute('data-theme', theme);
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLORS[theme]);
}

export function setThemeChoice(choice: ThemeChoice): void {
  memory = choice;
  try {
    localStorage.setItem(THEME_STORAGE_KEY, choice);
  } catch {
    // Not critical: the theme still changes for this visit.
  }
  applyTheme(choice);
  notifyThemeChoice();
}

export function subscribeThemeChoice(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function notifyThemeChoice(): void {
  listeners.forEach((l) => l());
}
