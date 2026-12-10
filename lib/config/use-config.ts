'use client';
import { useSyncExternalStore } from 'react';
import { getConfig, subscribeConfig } from './config-store';
import type { ConfigValue } from './defaults';
import type { ConfigKey } from './keys';

export function useConfig<K extends ConfigKey>(key: K): ConfigValue<K> {
  return useSyncExternalStore(
    subscribeConfig,
    () => getConfig(key),
    () => getConfig(key),
  );
}
