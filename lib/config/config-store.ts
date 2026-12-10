import { DEFAULTS, type ConfigValue } from './defaults';
import type { ConfigKey } from './keys';

type Overrides = Partial<Record<ConfigKey, unknown>>;
let overrides: Overrides = {};
const listeners = new Set<() => void>();

/** Called by lib/firebase/remote-config after fetch+activate (or by tests). */
export function setConfigOverrides(next: Overrides) {
  overrides = next;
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
  const v = key in overrides ? coerce(key, overrides[key]) : undefined;
  return (v ?? (DEFAULTS[key] as unknown)) as ConfigValue<K>;
}
