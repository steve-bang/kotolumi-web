'use client';
import { useSyncExternalStore } from 'react';
import { readThemeChoice, subscribeThemeChoice, type ThemeChoice } from './theme';

/** The learner's saved choice; "system" while the page is still the prerendered HTML. */
export function useThemeChoice(): ThemeChoice {
  return useSyncExternalStore(subscribeThemeChoice, readThemeChoice, () => 'system');
}
