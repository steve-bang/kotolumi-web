import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { buildContent } from './build';
import { getLesson, getManifest, getRoadmap, resetContentCache } from './loader';

const files = buildContent({
  lessons: [
    {
      file: 'lesson.hira-k.json',
      json: readFileSync('tests/fixtures/content/lessons/lesson.hira-k.json', 'utf8'),
    },
  ],
  roadmap: readFileSync('tests/fixtures/content/roadmap.json', 'utf8'),
});
const byUrl = new Map(files.map((f) => [`/${f.path}`, f.body]));

function stubFetch(handler: (url: string) => Response | Promise<Response>) {
  const fn = vi.fn((url: string) => Promise.resolve(handler(url)));
  vi.stubGlobal('fetch', fn);
  return fn;
}
const ok = (url: string) =>
  byUrl.has(url) ? new Response(byUrl.get(url)) : new Response('', { status: 404 });

beforeEach(() => {
  resetContentCache();
  const store = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
  });
});
afterEach(() => vi.unstubAllGlobals());

describe('content loader', () => {
  it('should load a lesson through the manifest and cache it in memory', async () => {
    const fetchFn = stubFetch(ok);
    const a = await getLesson('lesson.hira-k');
    const b = await getLesson('lesson.hira-k');
    expect(a.code).toBe('lesson.hira-k');
    expect(b).toBe(a);
    expect(fetchFn).toHaveBeenCalledTimes(2); // manifest + lesson, once
  });
  it('should load the roadmap through the manifest', async () => {
    stubFetch(ok);
    const roadmap = await getRoadmap();
    expect(roadmap.phases).toHaveLength(7);
  });
  it('should revalidate the manifest with no-cache', async () => {
    const fetchFn = stubFetch(ok);
    await getManifest();
    expect(fetchFn).toHaveBeenCalledWith('/content/manifest.json', { cache: 'no-cache' });
  });
  it('should fall back to the last known manifest when offline', async () => {
    stubFetch(ok);
    await getManifest();
    resetContentCacheKeepStorage();
    stubFetch(() => {
      throw new TypeError('Failed to fetch');
    });
    await expect(getManifest()).resolves.toMatchObject({ schemaVersion: 1 });
  });
  it('should report OFFLINE when offline and nothing is known', async () => {
    stubFetch(() => {
      throw new TypeError('Failed to fetch');
    });
    await expect(getLesson('lesson.hira-k')).rejects.toMatchObject({
      code: 'OFFLINE',
      retryable: true,
    });
  });
  it('should report NOT_FOUND for an unknown lesson code', async () => {
    stubFetch(ok);
    await expect(getLesson('lesson.nope')).rejects.toMatchObject({ code: 'NOT_FOUND' });
  });
  it('should refresh the manifest once when a versioned file was replaced by a deploy', async () => {
    const oldManifest = JSON.parse(byUrl.get('/content/manifest.json')!);
    oldManifest.lessons['lesson.hira-k'].path = '/content/vOLD/lessons/lesson.hira-k.json';
    let manifestCalls = 0;
    stubFetch((url) => {
      if (url === '/content/manifest.json') {
        manifestCalls++;
        return new Response(manifestCalls === 1 ? JSON.stringify(oldManifest) : byUrl.get(url)!);
      }
      return ok(url);
    });
    await expect(getLesson('lesson.hira-k')).resolves.toMatchObject({ code: 'lesson.hira-k' });
    expect(manifestCalls).toBe(2);
  });
  it('should reject malformed lesson data', async () => {
    stubFetch((url) =>
      url.endsWith('lesson.hira-k.json') ? new Response('{"nope":true}') : ok(url),
    );
    await expect(getLesson('lesson.hira-k')).rejects.toMatchObject({ code: 'INVALID_DATA' });
  });
});

/** Drop only the in-memory copy, keep localStorage (simulates a page reload). */
function resetContentCacheKeepStorage() {
  const saved = localStorage.getItem('kotolumi.content.manifest');
  resetContentCache();
  if (saved) localStorage.setItem('kotolumi.content.manifest', saved);
}
