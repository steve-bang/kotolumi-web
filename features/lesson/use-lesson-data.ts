'use client';
import { useCallback, useEffect, useState } from 'react';
import { getLesson } from '@/lib/content/loader';
import type { Lesson } from '@/lib/content/schema';
import type { AppError } from '@/lib/errors/app-error';
import { mapFirebaseError } from '@/lib/errors/map-firebase-error';
import { getProgress } from '@/lib/repo';
import { resumeIndex } from './lesson-machine';

type Loaded = { lesson: Lesson; startStep: number } | { error: AppError };
export type LessonData =
  | { status: 'loading' }
  | { status: 'error'; error: AppError }
  | { status: 'ready'; lesson: Lesson; startStep: number };

/** Loads the lesson content and where the learner left off. Progress is best effort. */
export function useLessonData(uid: string, code: string) {
  const [attempt, setAttempt] = useState(0);
  const key = `${uid}|${code}|${attempt}`;
  // The result is tagged with the request it answers, so a new request reads as "loading"
  // without resetting state inside the effect.
  const [result, setResult] = useState<{ key: string; value: Loaded }>();

  useEffect(() => {
    let cancelled = false;
    Promise.all([getLesson(code), getProgress(uid, code).catch(() => undefined)])
      .then(([lesson, progress]): Loaded => ({
        lesson,
        startStep: resumeIndex(lesson, progress?.stepIndex),
      }))
      .catch((e: unknown): Loaded => ({ error: mapFirebaseError(e) }))
      .then((value) => {
        if (!cancelled) setResult({ key, value });
      });
    return () => {
      cancelled = true;
    };
  }, [uid, code, key]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  const data: LessonData =
    result?.key !== key
      ? { status: 'loading' }
      : 'error' in result.value
        ? { status: 'error', error: result.value.error }
        : { status: 'ready', ...result.value };
  return { data, retry };
}
