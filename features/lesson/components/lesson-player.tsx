'use client';
import { LevelUpDialog } from '@/components/ui/level-up-dialog';
import { useLevelUp } from '@/lib/journey/use-level-up';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import type { Lesson, RoadmapLesson } from '@/lib/content/schema';
import { vi } from '@/lib/copy/vi';
import { getConfig } from '@/lib/config/config-store';
import { CONFIG } from '@/lib/config/keys';
import {
  completeLesson,
  queueLearnedItems,
  recordLessonDay,
  saveStep,
  syncInBackground,
} from '@/lib/repo';
import { ROUTES } from '@/lib/routes';
import { toLocalDate } from '@/lib/time/local-date';
import { cn } from '@/lib/utils/cn';
import {
  currentQuestion,
  initialState,
  lessonReducer,
  lessonResult,
  type LessonAction,
} from '../lesson-machine';
import { CompleteScreen } from './complete-screen';
import { ExitSheet } from './exit-sheet';
import { LearnStep } from './learn-step';
import { LectureStep } from './lecture-step';
import { LessonFooter } from './lesson-footer';
import { LessonHeader } from './lesson-header';
import { QuizStep } from './quiz-step';

/** Codes of every character the lesson teaches. */
function learnedCodes(lesson: Lesson): string[] {
  return lesson.steps.flatMap((s) => (s.kind === 'learn' ? s.chars.map((c) => c.code) : []));
}

interface Props {
  lesson: Lesson;
  uid: string;
  timeZone: string;
  startStep: number;
  next: RoadmapLesson | null;
  afterComplete?: React.ReactNode;
}

export function LessonPlayer({ lesson, uid, timeZone, startStep, next, afterComplete }: Props) {
  const router = useRouter();
  const [state, setState] = useState(() => initialState(startStep));
  const [exitOpen, setExitOpen] = useState(false);
  const [completion, setCompletion] = useState<{ minutes: number; today: string }>();
  const [startedAt] = useState(() => Date.now());
  const { levelUp, award, dismiss } = useLevelUp(uid);

  /**
   * Reducer stays pure; persistence lives here, in the event handler, so it runs exactly once per
   * user action. Writes are not awaited: they sync in the background (works offline).
   */
  const act = (action: LessonAction) => {
    const next = lessonReducer(lesson, state, action);
    if (next === state) return;
    setState(next);

    if (next.finished && !state.finished) {
      const now = new Date();
      const minutes = Math.max(1, Math.round((now.getTime() - startedAt) / 60_000));
      const { correct, total } = lessonResult(lesson, next);
      const today = toLocalDate(now, timeZone);
      syncInBackground(completeLesson(uid, lesson.code, { correct, total }));
      const lessonPoints = getConfig(CONFIG.pointsPerLesson);
      syncInBackground(recordLessonDay(uid, today, minutes, lessonPoints));
      award(lessonPoints);
      // Learned characters enter the review queue (an existing schedule is never reset).
      queueLearnedItems(uid, learnedCodes(lesson), now, getConfig(CONFIG.reviewFirstIntervalHours));
      setCompletion({ minutes, today });
    } else if (next.stepIndex !== state.stepIndex) {
      syncInBackground(saveStep(uid, lesson.code, next.stepIndex));
    }
  };

  if (state.finished && completion) {
    return (
      <>
        <CompleteScreen
          lesson={lesson}
          result={lessonResult(lesson, state)}
          minutes={completion.minutes}
          uid={uid}
          today={completion.today}
          next={next}
        />
        {afterComplete}
        <LevelUpDialog
          level={levelUp?.level ?? null}
          points={levelUp?.points ?? 0}
          onClose={dismiss}
        />
      </>
    );
  }

  const step = lesson.steps[state.stepIndex]!;
  const question = currentQuestion(lesson, state);
  const lastOfStep =
    step.kind === 'lecture'
      ? true
      : step.kind === 'learn'
        ? state.cursor === step.chars.length - 1
        : state.cursor === step.questions.length - 1;
  const lastStep = state.stepIndex === lesson.steps.length - 1;

  const nextLabel =
    step.kind === 'lecture'
      ? vi.lesson.lectureStart
      : step.kind === 'learn' && !lastOfStep
        ? lesson.itemKind === 'word'
          ? vi.lesson.nextWord
          : vi.lesson.nextChar
        : lastOfStep && lastStep
          ? vi.lesson.finish
          : vi.lesson.next;

  return (
    <div className="flex min-h-dvh flex-col">
      <LessonHeader lesson={lesson} stepIndex={state.stepIndex} onExit={() => setExitOpen(true)} />
      <main
        className={cn(
          'mx-auto w-full flex-1 overflow-y-auto p-4 sm:px-6 sm:py-6 lg:px-8',
          step.kind === 'quiz' ? 'max-w-reading' : 'max-w-lesson',
        )}
      >
        {step.kind === 'lecture' ? (
          <div key={step.label} className="animate-step-in">
            <LectureStep step={step} />
          </div>
        ) : step.kind === 'learn' ? (
          <LearnStep
            step={step}
            itemKind={lesson.itemKind}
            cursor={state.cursor}
            furthest={state.furthest}
            onSelect={(index) => act({ type: 'selectChar', index })}
          />
        ) : (
          question && (
            <QuizStep
              key={question.code}
              label={step.label}
              question={question}
              index={state.cursor}
              total={step.questions.length}
              picked={state.picked}
              onPick={(optionCode) => act({ type: 'pick', optionCode })}
            />
          )
        )}
      </main>
      <LessonFooter
        nextLabel={nextLabel}
        nextDisabled={step.kind === 'quiz' && state.picked === null}
        onBack={() => act({ type: 'back' })}
        onNext={() => act({ type: 'next' })}
        onSkip={step.kind === 'lecture' ? () => act({ type: 'next' }) : undefined}
      />
      <ExitSheet
        open={exitOpen}
        resumeStep={{ n: state.stepIndex + 1, label: step.label }}
        onKeepLearning={() => setExitOpen(false)}
        onLeave={() => router.push(ROUTES.roadmap)}
      />
    </div>
  );
}
