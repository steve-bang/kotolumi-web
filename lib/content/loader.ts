import { AppError } from '../errors/app-error';
import { lessonSchema, manifestSchema, type Lesson, type Manifest } from './schema';

const MANIFEST_URL = '/content/manifest.json';
const MANIFEST_STORAGE_KEY = 'kotolumi.content.manifest';

const lessonCache = new Map<string, Lesson>();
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

async function fetchLesson(code: string, manifest: Manifest): Promise<Lesson> {
  const entry = manifest.lessons[code];
  if (!entry) throw new AppError('NOT_FOUND', false);
  const data = await fetchJson(entry.path);
  const parsed = lessonSchema.safeParse(data);
  if (!parsed.success) throw new AppError('INVALID_DATA', false, parsed.error);
  return parsed.data;
}

export async function getLesson(code: string): Promise<Lesson> {
  const hit = lessonCache.get(code);
  if (hit) return hit;
  let lesson: Lesson;
  try {
    lesson = await fetchLesson(code, await getManifest());
  } catch (e) {
    // A new deploy may have replaced the versioned file we cached a manifest for: refresh once.
    if (e instanceof AppError && e.code === 'NOT_FOUND') {
      lesson = await fetchLesson(code, await getManifest({ refresh: true }));
    } else {
      throw e;
    }
  }
  lessonCache.set(code, lesson);
  return lesson;
}

/** Test helper. */
export function resetContentCache() {
  lessonCache.clear();
  manifestCache = undefined;
}
