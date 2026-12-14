'use client';
import { CONFIG } from '@/lib/config/keys';
import { useConfig } from '@/lib/config/use-config';

/** Email and password sign-in is switched off: Google is the only way in unless this is turned on. */
export function usePasswordAuth(): boolean {
  return useConfig(CONFIG.featurePasswordAuth);
}
