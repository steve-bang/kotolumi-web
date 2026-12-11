import { DEFAULTS, type ConfigValue } from './defaults';
import type { ConfigKey } from './keys';

type Overrides = Partial<Record<ConfigKey, unknown>>;
let overrides: Overrides = {};
/**
 * Coerced values by key. `useSyncExternalStore` calls `getConfig` on every render and needs the
 * SAME value back until something changes; an array parsed from Remote Config's JSON string is a
 * new object each time, which made React loop forever (error #185). Cleared on every change.
 */
let resolved = new Map<ConfigKey, unknown>();
const listeners = new Set<() => void>();

/** Called by lib/firebase/remote-config after fetch+activate (or by tests). */
export function setConfigOverrides(next: Overrides) {
  overrides = next;
  resolved = new Map();
  listeners.forEach((l) => l());
}

export function subscribeConfig(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

function coerce<K extends ConfigKey>(key: K, raw: unknown): ConfigValue<K> | undefined {
  const d = DEFAULTS[key] as unknown;
  try {
    if (typeof d === 'boolean') {
      if (typeof raw === 'boolean') return raw as ConfigValue<K>;
      if (raw === 'true' || raw === 'false') return (raw === 'true') as ConfigValue<K>;
    } else if (typeof d === 'number') {
      const n = typeof raw === 'number' ? raw : Number(raw);
      if (Number.isFinite(n)) return n as ConfigValue<K>;
    } else if (Array.isArray(d)) {
      const arr = typeof raw === 'string' ? JSON.parse(raw) : raw;
      if (Array.isArray(arr) && arr.length > 0 && arr.every((x) => Number.isFinite(x))) {
        return arr as ConfigValue<K>;
      }
    }
  } catch {
    /* fall through to default */
  }
  return undefined;
}

export function getConfig<K extends ConfigKey>(key: K): ConfigValue<K> {
  if (resolved.has(key)) return resolved.get(key) as ConfigValue<K>;
  const v = key in overrides ? coerce(key, overrides[key]) : undefined;
  const value = (v ?? (DEFAULTS[key] as unknown)) as ConfigValue<K>;
  resolved.set(key, value);
  return value;
}
