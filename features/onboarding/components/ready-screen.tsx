'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { CONFIG } from '@/lib/config/keys';
import { useConfig } from '@/lib/config/use-config';
import { vi } from '@/lib/copy/vi';
import { completeOnboarding, syncInBackground } from '@/lib/repo';
import { ROUTES } from '@/lib/routes';
import { useRoadmapContent } from '@/lib/roadmap/use-roadmap-view';
import { updateSessionProfile, useSessionStore } from '@/stores/session.store';
import { useUiStore } from '@/stores/ui.store';
import { useOnboardingStore } from '../onboarding.store';
import { useLeaveIfOnboarded } from '../use-leave-if-onboarded';

const copy = vi.onboarding.ready;

export function ReadyScreen() {
  const router = useRouter();
  const session = useSessionStore();
  const draft = useOnboardingStore();
  const goalOptions = vi.onboarding.goal.options;
  const defaultGoal = useConfig(CONFIG.onboardingGoalDefaultMinutes);
  const { state } = useRoadmapContent();
  const [saving, setSaving] = useState(false);
  const leaving = useLeaveIfOnboarded(saving);

  if (session.status !== 'ready' || leaving) return null;
  const { uid, profile } = session;

  const firstLesson =
    state.status === 'ready'
      ? state.data.phases.flatMap((p) => p.units.flatMap((u) => u.lessons)).find((l) => l.steps)
      : undefined;
  // No lesson to start when the roadmap failed to load or has no lesson with content yet.
  const hasLesson = state.status === 'loading' || firstLesson !== undefined;
  const goalCopy = goalOptions[draft.dailyGoalMinutes] ?? goalOptions[defaultGoal];

  /** Saves in the background (works offline) and moves on at once. */
  const finish = (destination: string) => {
    if (saving) return;
    setSaving(true);
    const { profile: saved, write } = completeOnboarding(uid, profile, {
      level: draft.level,
      scripts: ['hiragana'],
      dailyGoalMinutes: draft.dailyGoalMinutes,
      display: draft.display,
    });
    syncInBackground(write);
    updateSessionProfile(saved);
    useUiStore.getState().hydrate(draft.display);
    // Replace, so Back from the first lesson does not return to this screen.
    router.replace(destination);
  };

  const plan = [
    [copy.startPoint, copy.startPointValue],
    [copy.goal, copy.goalValue(goalCopy?.range ?? vi.lesson.minutes(draft.dailyGoalMinutes))],
    [copy.display, copy.displayValue(draft.display.romaji, draft.display.furigana)],
  ] as const;

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col md:max-w-[560px]">
      <main className="flex flex-1 flex-col gap-4 px-5 pt-5 pb-2">
        <div className="flex flex-col items-center gap-2.5 pt-1 text-center">
          <div className="bg-brand flex size-16 items-center justify-center rounded-full">
            <svg
              width="30"
              height="30"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#fff"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M5 12l5 5 9-10" />
            </svg>
          </div>
          <h1 className="m-0 text-[26px] leading-tight font-bold tracking-[-0.01em]">
            {copy.title}
          </h1>
          <p lang="ja" className="text-brand-strong m-0 text-sm font-medium">
            {copy.jp}
          </p>
        </div>

        <section
          aria-label={copy.plan}
          className="border-line rounded-[18px] border bg-white px-4 py-1"
        >
          {plan.map(([k, v], i) => (
            <div
              key={k}
              className={`flex min-h-12 items-baseline justify-between gap-3 py-3 text-sm ${i ? 'border-line border-t' : ''}`}
            >
              <span className="text-ink-muted">{k}</span>
              <span className="text-right font-semibold">{v}</span>
            </div>
          ))}
        </section>

        {firstLesson && (
          <section
            aria-label={copy.firstLessonAria}
            className="bg-brand-soft rounded-[18px] px-4 py-3.5"
          >
            <div className="text-brand-strong text-[11px] font-semibold tracking-[0.08em]">
              {copy.firstLesson(firstLesson.minutes)}
            </div>
            <div lang="ja" className="font-jp mt-1 text-base font-semibold">
              {firstLesson.title}
            </div>
            {firstLesson.summary && (
              <div className="text-ink-muted mt-0.5 text-[13px]">{firstLesson.summary}</div>
            )}
          </section>
        )}

        <section className="bg-danger-bg rounded-[18px] px-4 py-3.5 text-[13px] leading-relaxed text-[#4a4043]">
          <strong className="text-ink text-sm">{copy.guestTitle}</strong>
          <br />
          {copy.guestBody}
        </section>
      </main>

      <footer className="flex flex-col gap-1 px-4 pt-2 pb-4">
        {/* Stable while the roadmap loads; without a first lesson there is only Home to offer. */}
        <Button
          size="lg"
          className="h-[54px]"
          disabled={saving || (state.status === 'loading' && !firstLesson)}
          onClick={() => finish(firstLesson ? ROUTES.lesson(firstLesson.code) : ROUTES.home)}
        >
          {saving ? copy.saving : hasLesson ? copy.startLesson : copy.seeHome}
        </Button>
        {hasLesson && (
          <button
            type="button"
            disabled={saving}
            onClick={() => finish(ROUTES.home)}
            className="text-brand-deep disabled:text-ink-faint focus-visible:outline-brand flex h-11 items-center justify-center text-sm font-semibold focus-visible:outline-2"
          >
            {copy.seeHome}
          </button>
        )}
      </footer>
    </div>
  );
}
