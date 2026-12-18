'use client';
import { useMemo, useState } from 'react';
import { LevelUpDialog } from '@/components/ui/level-up-dialog';
import { useLevelUp } from '@/lib/journey/use-level-up';
import { LoadError } from '@/components/feedback/load-error';
import { Skeleton } from '@/components/feedback/skeleton';
import { CONFIG } from '@/lib/config/keys';
import { useConfig } from '@/lib/config/use-config';
import { vi } from '@/lib/copy/vi';
import {
  buildQuestions,
  estimateMinutes,
  type PracticeMode as Mode,
  type Question,
} from '@/lib/practice/questions';
import { ROUTES } from '@/lib/routes';
import { useRoadmapView } from '@/lib/roadmap/use-roadmap-view';
import { useSessionStore } from '@/stores/session.store';
import { learnedCodes, usePracticeData, type PracticeData } from '../use-practice-data';
import { PracticeEmpty } from './practice-empty';
import { PracticeHub } from './practice-hub';
import { PracticeMode } from './practice-mode';
import { PracticeResult } from './practice-result';
import { PracticeSession, type PracticeOutcome } from './practice-session';

type Step =
  | { name: 'hub' }
  | { name: 'mode' }
  | { name: 'session'; mode: Mode; count: number; questions: Question[]; round: number }
  | { name: 'result'; outcome: PracticeOutcome; mode: Mode; count: number };

export function PracticeScreen() {
  const session = useSessionStore();
  if (session.status !== 'ready') return null; // <SessionGate> guarantees a ready session
  return <PracticeLoader uid={session.uid} timeZone={session.profile.timeZone} />;
}

function PracticeLoader({ uid, timeZone }: { uid: string; timeZone: string }) {
  const { state, retry } = usePracticeData(uid);
  if (state.status === 'loading') {
    return (
      <main aria-busy="true" className="max-w-reading flex flex-col gap-3 p-4 sm:p-6 lg:p-8">
        <Skeleton className="h-7 w-1/3" />
        <Skeleton className="h-32 w-full rounded-xl" />
        <Skeleton className="h-48 w-full rounded-xl" />
      </main>
    );
  }
  if (state.status === 'error')
    return <LoadError title={vi.practice.loadFail} error={state.error} onRetry={retry} />;
  return <PracticeContent uid={uid} timeZone={timeZone} data={state.data} />;
}

function PracticeContent(props: { uid: string; timeZone: string; data: PracticeData }) {
  const { levelUp, award, dismiss } = useLevelUp(props.uid);
  return (
    <>
      <PracticeBody {...props} onAward={award} />
      <LevelUpDialog
        level={levelUp?.level ?? null}
        points={levelUp?.points ?? 0}
        onClose={dismiss}
      />
    </>
  );
}

function PracticeBody({
  uid,
  timeZone,
  data,
  onAward,
}: {
  uid: string;
  timeZone: string;
  data: PracticeData;
  onAward: (points: number) => void;
}) {
  const minChars = useConfig(CONFIG.practiceMinLearnedChars);
  const counts = useConfig(CONFIG.practiceQuestionCounts);
  const defaultCount = useConfig(CONFIG.practiceDefaultCount);
  const secondsPerQuestion = useConfig(CONFIG.practiceSecondsPerQuestion);
  const optionCount = useConfig(CONFIG.practiceOptionCount);
  const boxCount = useConfig(CONFIG.reviewLeitnerIntervalsDays).length;
  const roadmap = useRoadmapView(uid);

  const [step, setStep] = useState<Step>({ name: 'hub' });
  const [mode, setMode] = useState<Mode>('listen');
  const [count, setCount] = useState(defaultCount);

  const pool = useMemo(() => learnedCodes(data), [data]);
  const mastered = data.items.filter((i) => i.box >= boxCount).length;
  if (pool.length < minChars) {
    const next = roadmap.state.status === 'ready' ? roadmap.state.data.next : undefined;
    return (
      <PracticeEmpty
        learned={pool.length}
        min={minChars}
        lessonHref={next ? ROUTES.lesson(next.entry.code) : ROUTES.roadmap}
        hasNextLesson={!!next}
      />
    );
  }

  // Questions are drawn once, here, so re-renders of the session never reshuffle them.
  const start = (m: Mode, n: number, round: number) =>
    setStep({
      name: 'session',
      mode: m,
      count: n,
      round,
      questions: buildQuestions(pool, { mode: m, count: n, optionCount }),
    });

  return (
    <>
      <PracticeHub
        learned={pool.length}
        mastered={mastered}
        suggestion={{
          count: defaultCount,
          minutes: estimateMinutes(defaultCount, secondsPerQuestion),
        }}
        onStart={(m) => {
          setMode(m);
          setStep({ name: 'mode' });
        }}
      />
      {step.name === 'mode' && (
        <PracticeMode
          mode={mode}
          count={count}
          counts={counts}
          secondsPerQuestion={secondsPerQuestion}
          learned={pool.length}
          onMode={setMode}
          onCount={setCount}
          onBack={() => setStep({ name: 'hub' })}
          onStart={() => start(mode, count, 0)}
        />
      )}
      {step.name === 'session' && (
        <PracticeSession
          key={step.round}
          uid={uid}
          timeZone={timeZone}
          questions={step.questions}
          items={data.items}
          chars={data.chars}
          onFinish={(outcome) => {
            onAward(outcome.points);
            setStep({ name: 'result', outcome, mode: step.mode, count: step.count });
          }}
        />
      )}
      {step.name === 'result' && (
        <PracticeResult
          outcome={step.outcome}
          chars={data.chars}
          onAgain={() => start(step.mode, step.count, Date.now())}
          onHub={() => setStep({ name: 'hub' })}
        />
      )}
    </>
  );
}
