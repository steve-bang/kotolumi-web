import { fetchAndActivate, getAll, getRemoteConfig } from 'firebase/remote-config';
import { getFirebaseApp } from './app';
import { setConfigOverrides } from '@/lib/config/config-store';
import { DEFAULTS } from '@/lib/config/defaults';

/** Best effort: if it fails, the app keeps running on DEFAULTS. */
export async function loadRemoteConfig(): Promise<void> {
  try {
    const rc = getRemoteConfig(getFirebaseApp());
    rc.settings.minimumFetchIntervalMillis = 3_600_000;
    rc.defaultConfig = Object.fromEntries(
      Object.entries(DEFAULTS).map(([k, v]): [string, string | number | boolean] => [
        k,
        typeof v === 'object' ? JSON.stringify(v) : v,
      ]),
    );
    await fetchAndActivate(rc);
    const all = getAll(rc);
    setConfigOverrides(Object.fromEntries(Object.entries(all).map(([k, v]) => [k, v.asString()])));
  } catch {
    /* keep defaults */
  }
}
