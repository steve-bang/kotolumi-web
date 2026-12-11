import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { dequeueItems, queueItems, readQueuedItems } from './items-outbox';

function fakeStorage() {
  const map = new Map<string, string>();
  return {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => void map.set(k, v),
    removeItem: (k: string) => void map.delete(k),
  };
}

describe('items outbox', () => {
  beforeEach(() => vi.stubGlobal('localStorage', fakeStorage()));
  afterEach(() => vi.unstubAllGlobals());

  it('should keep what was queued, per learner', () => {
    queueItems('u1', ['hira.ka', 'hira.ki'], 1000);
    queueItems('u2', ['hira.ku'], 2000);
    expect(readQueuedItems('u1')).toEqual([{ atMs: 1000, codes: ['hira.ka', 'hira.ki'] }]);
    expect(readQueuedItems('u2')).toEqual([{ atMs: 2000, codes: ['hira.ku'] }]);
  });

  it('should keep entries in the order they were queued', () => {
    queueItems('u1', ['a'], 1);
    queueItems('u1', ['b'], 2);
    expect(readQueuedItems('u1').map((e) => e.atMs)).toEqual([1, 2]);
  });

  it('should ignore an empty list', () => {
    queueItems('u1', [], 1);
    expect(readQueuedItems('u1')).toEqual([]);
  });

  it('should remove only the entry that was handed over', () => {
    queueItems('u1', ['a'], 1);
    queueItems('u1', ['b'], 2);
    dequeueItems('u1', { atMs: 1, codes: ['a'] });
    expect(readQueuedItems('u1')).toEqual([{ atMs: 2, codes: ['b'] }]);
    dequeueItems('u1', { atMs: 2, codes: ['b'] });
    expect(readQueuedItems('u1')).toEqual([]);
  });

  it('should read corrupt data as empty instead of throwing', () => {
    localStorage.setItem('kotolumi.outbox.items.u1', '{not json');
    expect(readQueuedItems('u1')).toEqual([]);
    localStorage.setItem('kotolumi.outbox.items.u1', JSON.stringify([{ atMs: 'x', codes: [] }]));
    expect(readQueuedItems('u1')).toEqual([]);
  });

  it('should not throw when storage is unavailable', () => {
    vi.stubGlobal('localStorage', {
      getItem: () => {
        throw new Error('denied');
      },
      setItem: () => {
        throw new Error('denied');
      },
      removeItem: () => {
        throw new Error('denied');
      },
    });
    expect(() => queueItems('u1', ['a'], 1)).not.toThrow();
    expect(readQueuedItems('u1')).toEqual([]);
  });
});
