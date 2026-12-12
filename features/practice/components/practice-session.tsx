'use client';
import { PRESSABLE_CARD } from '@/components/ui/pressable';
import { Icon } from '@/components/ui/icon';
import Link from 'next/link';
import { useEffect, useReducer, useRef, useState } from 'react';
import { AudioButton } from '@/components/jp/audio-button';
import { Button } from '@/components/ui/button';
import { ProgressBar } from '@/components/ui/progress-bar';
import { CONFIG } from '@/lib/config/keys';
import { useConfig } from '@/lib/config/use-config';
import type { CharIndex } from '@/lib/content/schema';
import { vi } from '@/lib/copy/vi';
import { pronounce } from '@/lib/audio/speak';
import type { Question } from '@/lib/practice/questions';
import { recordReviewStep, saveItem, saveSession, syncInBackground } from '@/lib/repo';
import { ROUTES } from '@/lib/routes';
import { applyGrade } from '@/lib/srs/grade';
import type { ItemState } from '@/lib/srs/types';
import { toLocalDate } from '@/lib/time/local-date';
import { cn } from '@/lib/utils/cn';
import {
  correctCount,
  currentQuestion,
  initialPractice,
  isCorrect,
  missedCodes,
  practiceReducer,
} from '../practice-machine';

const copy = vi.practice;

export interface PracticeOutcome {
  total: number;
  correct: number;
  minutes: number;
  seconds: number;
  points: number;
  /** Characters missed at least once, already rescheduled for today. */
  missed: string[];
}

interface Props {
  uid: string;
  timeZone: string;
  questions: Question[];
  items: ItemState[];
  chars: CharIndex['chars'];
  onFinish: (outcome: PracticeOutcome) => void;
}

type OptionState = 'idle' | 'picked-wrong' | 'answer';

const OPTION_STYLE: Record<OptionState, string> = {
  idle: 'border-border bg-surface enabled:hover:border-border-brand',
  'picked-wrong': 'border-incorrect bg-error-bg',
  answer: 'border-correct bg-success-bg',
};

/** One practice run: ask, show the verdict, move on; wrong answers go back into the review queue. */
export function PracticeSession({ uid, timeZone, questions, items, chars, onFinish }: Props) {
  const [state, dispatch] = useReducer(practiceReducer, questions, initialPractice);
  const [startedAt] = useState(() => Date.now());
  const started = useRef(false); // set on the first answer
  const intervals = useConfig(CONFIG.reviewLeitnerIntervalsDays);
  const pointsPerAnswer = useConfig(CONFIG.pointsPerPracticeAnswer);

  const q = currentQuestion(state);
  const info = q ? chars[q.code] : undefined;

  // Play the sound when a listening question appears (the learner has just tapped "start").
  useEffect(() => {
    if (q?.mode === 'listen' && info) pronounce({ text: info.ch, audio: info.audio });
  }, [q, info]);

  if (!q || !info) return null;
  const verdict = isCorrect(state);
  const answered = state.picked !== null;
  const isLast = state.index === state.questions.length - 1;

  const pick = (code: string) => {
    if (answered) return;
    dispatch({ type: 'pick', code });
    // Count the day on the first answer so a half-finished run keeps its streak and points.
    const first = !started.current;
    started.current = true;
    syncInBackground(
      recordReviewStep(uid, toLocalDate(new Date(), timeZone), {
        first,
        minutes: first ? 1 : 0, // a run counts at least a minute; the rest is added at the end
        points: code === q.code ? pointsPerAnswer : 0,
      }),
    );
    if (code !== q.code) {
      // A miss puts the character back into today's review queue (box 1, lapse counted).
      const item = items.find((i) => i.code === q.code);
      if (item) syncInBackground(saveItem(uid, applyGrade(item, 'again', new Date(), intervals)));
    }
  };

  const next = () => {
    if (!isLast) return dispatch({ type: 'next' });
    const after = practiceReducer(state, { type: 'next' });
    const elapsed = Date.now() - startedAt;
    const minutes = Math.max(1, Math.round(elapsed / 60_000));
    const result = { total: after.questions.length, correct: correctCount(after), minutes };
    syncInBackground(saveSession(uid, { kind: 'practice', ...result }));
    const points = result.correct * pointsPerAnswer;
    if (minutes > 1) {
      syncInBackground(
        recordReviewStep(uid, toLocalDate(new Date(), timeZone), {
          first: false,
          minutes: minutes - 1,
          points: 0,
        }),
      );
    }
    onFinish({
      ...result,
      seconds: Math.round(elapsed / 1000),
      points,
      missed: missedCodes(after),
    });
  };

  const optionState = (code: string): OptionState => {
    if (!answered) return 'idle';
    if (code === q.code) return 'answer';
    return code === state.picked ? 'picked-wrong' : 'idle';
  };
  const tag = (s: OptionState) =>
    s === 'answer' ? copy.answer : s === 'picked-wrong' ? copy.picked : '';

  return (
    <div className="bg-background fixed inset-0 z-20 flex flex-col overflow-y-auto">
      <header className="max-w-reading mx-auto flex w-full items-center gap-2 py-2 pr-4 pl-2 sm:px-6 md:gap-4 md:py-4 lg:px-8">
        <Link
          href={ROUTES.practice}
          aria-label={copy.exit}
          className="text-muted-foreground hover:text-foreground focus-visible:outline-focus flex size-11 flex-none items-center justify-center focus-visible:outline-2"
        >
          <Icon name="close" />
        </Link>
        <ProgressBar
          value={(state.index / state.questions.length) * 100}
          label={copy.progressAria}
          className="flex-1"
        />
        <span className="text-muted-foreground text-body-sm min-w-9 text-right">
          {state.index + 1} / {state.questions.length}
        </span>
      </header>

      <main className="max-w-reading mx-auto flex w-full flex-1 flex-col gap-4 px-4 py-2 sm:px-6 md:pb-8">
        <section
          key={state.index}
          aria-label={copy.kind[q.mode]}
          className="animate-step-in md:border-border md:bg-surface flex flex-col gap-4 md:items-center md:gap-5 md:rounded-xl md:border md:p-8"
        >
          <div className="md:text-center">
            <div className="text-brand-foreground text-overline">{copy.kind[q.mode]}</div>
            <h1 className="text-h3 m-0 mt-1">{copy.prompt[q.mode]}</h1>
          </div>

          {q.mode === 'listen' ? (
            <div className="flex justify-center">
              <AudioButton
                iconOnly
                text={info.ch}
                audio={info.audio}
                label={copy.replay}
                className="bg-button-primary-bg border-button-primary-bg text-button-primary-text size-20 [&_svg]:size-8"
              />
            </div>
          ) : (
            <div lang="ja" className="font-jp text-brand-foreground text-glyph-focus text-center">
              {info.ch}
            </div>
          )}

          <div
            role="group"
            aria-label={copy.optionsAria}
            className="grid w-full grid-cols-2 gap-3 md:grid-cols-4 md:gap-3"
          >
            {q.options.map((code) => {
              const o = chars[code];
              if (!o) return null;
              const s = optionState(code);
              return (
                <button
                  key={code}
                  type="button"
                  disabled={answered}
                  aria-label={q.mode === 'listen' ? `${o.ch} (${o.romaji})` : o.romaji}
                  onClick={() => pick(code)}
                  className={cn(
                    PRESSABLE_CARD,
                    'text-foreground focus-visible:outline-focus flex min-h-[104px] flex-col items-center justify-center gap-0.5 rounded-xl border-2 focus-visible:outline-2 focus-visible:outline-offset-2 md:min-h-[120px] md:rounded-xl',
                    OPTION_STYLE[s],
                  )}
                >
                  {q.mode === 'listen' ? (
                    <span lang="ja" className="font-jp text-glyph-tile-1">
                      {o.ch}
                    </span>
                  ) : (
                    <span className="text-h2">{o.romaji}</span>
                  )}
                  <span
                    className={cn(
                      'text-caption flex min-h-4 items-center gap-1 font-semibold',
                      s === 'answer' ? 'text-success' : 'text-error',
                    )}
                  >
                    {tag(s) && <Icon name={s === 'answer' ? 'check' : 'close'} size={12} bold />}
                    {tag(s)}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <div role="status" className="min-h-[72px]">
          {verdict !== null && (
            <div
              className={cn(
                'animate-scale-in flex items-start gap-3 rounded-xl px-4 py-3 md:rounded-xl md:px-6 md:py-5',
                verdict ? 'bg-success-bg' : 'bg-error-bg',
              )}
            >
              <Icon
                name={verdict ? 'success' : 'error'}
                size={24}
                className={verdict ? 'text-success' : 'text-error'}
              />
              <div>
                <div
                  className={cn('text-body font-semibold', verdict ? 'text-success' : 'text-error')}
                >
                  {verdict ? copy.right : copy.wrong(info.ch, info.romaji)}
                </div>
                <p className="text-muted-foreground text-body-sm mt-1 mb-0">
                  {verdict
                    ? copy.rightBody(info.ch, info.romaji)
                    : copy.wrongBody(
                        state.picked ? (chars[state.picked]?.ch ?? '') : '',
                        chars[state.picked ?? '']?.romaji ?? '',
                      )}
                </p>
              </div>
            </div>
          )}
        </div>
      </main>

      <footer className="max-w-reading mx-auto w-full px-4 pt-3 pb-6 md:px-6">
        <Button size="lg" disabled={!answered} onClick={next}>
          {isLast ? copy.finish : copy.next}
        </Button>
      </footer>
    </div>
  );
}
