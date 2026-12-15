'use client';
import { useSessionStore } from '@/stores/session.store';
import { useLessonData } from '../use-lesson-data';
import { LessonPlayer } from './lesson-player';
import { LessonLoadError, LessonSkeleton } from './lesson-states';

/** Must be rendered inside <SessionGate>, which guarantees a ready session. */
export function LessonScreen({
  code,
  afterComplete,
}: {
  code: string;
  /** Rendered beside the completion screen (the page composes it from another feature). */
  afterComplete?: React.ReactNode;
}) {
  const session = useSessionStore();
  if (session.status !== 'ready') return <LessonSkeleton />;
  return (
    <LessonLoader
      uid={session.uid}
      timeZone={session.profile.timeZone}
      code={code}
      afterComplete={afterComplete}
    />
  );
}

function LessonLoader({
  uid,
  timeZone,
  code,
  afterComplete,
}: {
  uid: string;
  timeZone: string;
  code: string;
  afterComplete?: React.ReactNode;
}) {
  const { data, retry } = useLessonData(uid, code);
  if (data.status === 'loading') return <LessonSkeleton />;
  if (data.status === 'error') return <LessonLoadError error={data.error} onRetry={retry} />;
  return (
    <LessonPlayer
      key={data.lesson.code}
      lesson={data.lesson}
      uid={uid}
      timeZone={timeZone}
      startStep={data.startStep}
      next={data.next}
      afterComplete={afterComplete}
    />
  );
}
