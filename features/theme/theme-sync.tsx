'use client';
import { useEffect, useLayoutEffect } from 'react';
import { applyTheme, DARK_QUERY, notifyThemeChoice, THEME_STORAGE_KEY } from '@/lib/theme/theme';
import { useThemeChoice } from '@/lib/theme/use-theme';

/** Keeps <html data-theme> right after the head script: system changes, other tabs, navigation. */
export function ThemeSync() {
  const choice = useThemeChoice();

  // Also re-applies the attribute that React's development remount removes from <html>.
  useLayoutEffect(() => applyTheme(), [choice]);

  useEffect(() => {
    const media = window.matchMedia(DARK_QUERY);
    const onSystem = () => applyTheme();
    const onStorage = (e: StorageEvent) => {
      if (e.key !== THEME_STORAGE_KEY) return;
      applyTheme();
      notifyThemeChoice();
    };
    media.addEventListener('change', onSystem);
    window.addEventListener('storage', onStorage);
    return () => {
      media.removeEventListener('change', onSystem);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  return null;
}
