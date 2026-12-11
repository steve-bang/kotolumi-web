import { AppError } from '../errors/app-error';
import {
  lessonSchema,
  charIndexSchema,
  realLifeGroupSchema,
  manifestSchema,
  roadmapSchema,
  type CharIndex,
  type Lesson,
  type Manifest,
  type RealLifeGroup,
  type Roadmap,
} from './schema';

const MANIFEST_URL = '/content/manifest.json';
const MANIFEST_STORAGE_KEY = 'kotolumi.content.manifest';

const lessonCache = new Map<string, Lesson>();
const realLifeCache = new Map<string, RealLifeGroup>();
let roadmapCache: Roadmap | undefined;
let charsCache: CharIndex | undefined;
let manifestCache: Manifest | undefined;

function readStoredManifest(): Manifest | undefined {
  try {
    const raw = localStorage.getItem(MANIFEST_STORAGE_KEY);
    const parsed = raw ? manifestSchema.safeParse(JSON.parse(raw)) : undefined;
    return parsed?.success ? parsed.data : undefined;
  } catch {
    return undefined;
  }
}

function storeManifest(m: Manifest) {
  try {
    localStorage.setItem(MANIFEST_STORAGE_KEY, JSON.stringify(m));
  } catch {
    /* storage unavailable (private mode / quota): the in-memory copy still works */
  }
}

async function fetchJson(url: string, init?: RequestInit): Promise<unknown> {
  let res: Response;
  try {
    res = await fetch(url, init);
  } catch (e) {
    throw new AppError('OFFLINE', true, e);
  }
  if (res.status === 404) throw new AppError('NOT_FOUND', false);
  if (!res.ok) throw new AppError('UNKNOWN', res.status >= 500, new Error(`HTTP ${res.status}`));
  return res.json();
}

/**
 * Manifest is always revalidated (no-cache). If the network fails we fall back to the last
 * manifest we saw so already-downloaded, immutable lesson files keep working offline.
 */
export async function getManifest(opts: { refresh?: boolean } = {}): Promise<Manifest> {
  if (manifestCache && !opts.refresh) return manifestCache;
  try {
    const data = await fetchJson(MANIFEST_URL, { cache: 'no-cache' });
    const parsed = manifestSchema.safeParse(data);
    if (!parsed.success) throw new AppError('INVALID_DATA', false, parsed.error);
    manifestCache = parsed.data;
    storeManifest(parsed.data);
    return parsed.data;
  } catch (e) {
    const stored = manifestCache ?? readStoredManifest();
    if (stored && e instanceof AppError && e.code === 'OFFLINE') {
      manifestCache = stored;
      return stored;
    }
    throw e;
  }
}

async function fetchValidated<T>(
  url: string,
  schema: {
    safeParse: (d: unknown) => { success: true; data: T } | { success: false; error: unknown };
  },
): Promise<T> {
  const parsed = schema.safeParse(await fetchJson(url));
  if (!parsed.success) throw new AppError('INVALID_DATA', false, parsed.error);
  return parsed.data;
}

/**
 * Files are versioned and immutable, so a 404 means a new deploy replaced the version our manifest
 * points at: refresh the manifest once and retry.
 */
async function withFreshManifest<T>(load: (m: Manifest) => Promise<T>): Promise<T> {
  try {
    return await load(await getManifest());
  } catch (e) {
    if (e instanceof AppError && e.code === 'NOT_FOUND')
      return load(await getManifest({ refresh: true }));
    throw e;
  }
}

export async function getLesson(code: string): Promise<Lesson> {
  const hit = lessonCache.get(code);
  if (hit) return hit;
  const lesson = await withFreshManifest((m) => {
    const entry = m.lessons[code];
    if (!entry) throw new AppError('NOT_FOUND', false);
    return fetchValidated(entry.path, lessonSchema);
  });
  lessonCache.set(code, lesson);
  return lesson;
}

export async function getRoadmap(): Promise<Roadmap> {
  if (roadmapCache) return roadmapCache;
  roadmapCache = await withFreshManifest((m) => fetchValidated(m.roadmap, roadmapSchema));
  return roadmapCache;
}

export async function getCharIndex(): Promise<CharIndex> {
  if (charsCache) return charsCache;
  charsCache = await withFreshManifest((m) => fetchValidated(m.chars, charIndexSchema));
  return charsCache;
}

export async function getRealLifeGroup(code: string): Promise<RealLifeGroup> {
  const hit = realLifeCache.get(code);
  if (hit) return hit;
  const group = await withFreshManifest((m) => {
    const entry = m.realLife[code];
    if (!entry) throw new AppError('NOT_FOUND', false);
    return fetchValidated(entry.path, realLifeGroupSchema);
  });
  realLifeCache.set(code, group);
  return group;
}

/** Every real-life group in hub order. */
export async function getRealLifeGroups(): Promise<RealLifeGroup[]> {
  const manifest = await getManifest();
  const groups = await Promise.all(Object.keys(manifest.realLife).map(getRealLifeGroup));
  return groups.sort((a, b) => a.order - b.order);
}

/** Test helper. */
export function resetContentCache() {
  lessonCache.clear();
  realLifeCache.clear();
  roadmapCache = undefined;
  charsCache = undefined;
  manifestCache = undefined;
}
