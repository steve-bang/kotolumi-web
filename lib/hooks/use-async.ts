'use client';
import { useCallback, useEffect, useState } from 'react';
import type { AppError } from '@/lib/errors/app-error';
import { mapFirebaseError } from '@/lib/errors/map-firebase-error';

export type AsyncState<T> =
  { status: 'loading' } | { status: 'error'; error: AppError } | { status: 'ready'; data: T };

type Settled<T> = { ok: true; data: T } | { ok: false; error: AppError };

/**
 * Runs `load` and exposes loading / error / ready, plus `retry`. `load` must be stable
 * (wrap it in useCallback); a new function starts a new request. A result is tagged with the
 * request it answers, so switching request reads as "loading" without setState inside the effect.
 */
export function useAsync<T>(load: () => Promise<T>) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{
    load: () => Promise<T>;
    attempt: number;
    value: Settled<T>;
  }>();

  useEffect(() => {
    let cancelled = false;
    load()
      .then((data): Settled<T> => ({ ok: true, data }))
      .catch((e: unknown): Settled<T> => ({ ok: false, error: mapFirebaseError(e) }))
      .then((value) => {
        if (!cancelled) setResult({ load, attempt, value });
      });
    return () => {
      cancelled = true;
    };
  }, [load, attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  const state: AsyncState<T> =
    !result || result.load !== load || result.attempt !== attempt
      ? { status: 'loading' }
      : result.value.ok
        ? { status: 'ready', data: result.value.data }
        : { status: 'error', error: result.value.error };
  return { state, retry };
}
