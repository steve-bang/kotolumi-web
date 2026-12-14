'use client';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import { ErrorDetails } from '@/components/feedback/error-details';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Icon } from '@/components/ui/icon';
import { Notice } from '@/components/ui/notice';
import { isInAppBrowser } from '@/lib/account/in-app-browser';
import { CONFIG } from '@/lib/config/keys';
import { getConfig } from '@/lib/config/config-store';
import { vi } from '@/lib/copy/vi';
import { decidePrompt, dueMilestone, type PromptVariant } from '@/lib/guest/prompt';
import { readShownMilestone, saveShownMilestone } from '@/lib/guest/prompt-storage';
import { daysAway } from '@/lib/habit/habit';
import { useOnline } from '@/lib/hooks/use-online';
import { listDays, listItems } from '@/lib/repo';
import { computeStreak } from '@/lib/streak/compute';
import { toLocalDate } from '@/lib/time/local-date';
import { useSessionStore } from '@/stores/session.store';
import { useGoogleSignIn } from '../use-google-sign-in';
import { ConsentNote } from './consent-note';
import { PromptHeader } from './prompt-header';

const copy = vi.guestPrompt;
const KANA = /^(hira|kata)\./;

interface Win {
  variant: PromptVariant;
  /** Kana when the learner knows any, otherwise words. */
  kana: boolean;
  learned: number;
  points: number;
  studyDays: number;
  streak: number;
}

/**
 * Invites a guest to keep their progress, leading with what they have achieved. Due on the days in
 * `auth.guest_prompt_days`, once each. Mount it only on calm screens (Home, lesson complete).
 */
export function GuestPrompt() {
  const session = useSessionStore();
  const [win, setWin] = useState<Win | null>(null);
  const [open, setOpen] = useState(false);

  const guest = session.status === 'ready' && session.account.isGuest;
  const uid = session.status === 'ready' ? session.uid : '';
  const createdMs = session.status === 'ready' ? session.account.createdMs : 0;
  const timeZone = session.status === 'ready' ? session.profile.timeZone : '';

  useEffect(() => {
    // Google sign-in cannot work inside an app's web view; <InAppPrompt> covers those learners.
    if (!guest || !createdMs || isInAppBrowser(navigator.userAgent)) return;
    const today = toLocalDate(new Date(), timeZone);
    const ageDays = daysAway(toLocalDate(new Date(createdMs), timeZone), today) ?? 0;
    const schedule = getConfig(CONFIG.authGuestPromptDays);
    if (dueMilestone(ageDays, schedule, readShownMilestone(uid)) === null) return;

    let cancelled = false;
    const timer = setTimeout(() => {
      Promise.all([listItems(uid), listDays(uid)])
        .then(([items, days]) => {
          if (cancelled) return;
          const active = days.filter((d) => d.lessons + d.reviews > 0 || d.points > 0);
          const streak = computeStreak(
            active.map((d) => d.day),
            today,
            getConfig(CONFIG.streakFreezePerWeek),
          ).current;
          const decision = decidePrompt({
            ageDays,
            schedule,
            shownUpTo: readShownMilestone(uid),
            learned: items.length,
            streak,
          });
          if (!decision) return;
          const kana = items.filter((i) => KANA.test(i.code)).length;
          saveShownMilestone(uid, decision.milestone);
          setWin({
            variant: decision.variant,
            kana: kana > 0,
            learned: kana > 0 ? kana : items.length,
            points: days.reduce((sum, d) => sum + d.points, 0),
            studyDays: active.length,
            streak,
          });
          setOpen(true);
        })
        // The invitation is optional: never bother the learner with its failure.
        .catch((e: unknown) => console.warn('[guest-prompt] could not load', e));
    }, getConfig(CONFIG.uiGuestPromptDelayMs));
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [guest, uid, createdMs, timeZone]);

  if (!win) return null;
  return <WinDialog win={win} open={open} onClose={() => setOpen(false)} />;
}

function WinDialog({ win, open, onClose }: { win: Win; open: boolean; onClose: () => void }) {
  const { run, busy, problem } = useGoogleSignIn(onClose);
  const online = useOnline();
  const text = copy[win.variant];
  const title =
    win.variant === 'streak'
      ? copy.streak.title(win.streak)
      : copy.learned.title(win.learned, win.kana ? copy.chars : copy.words);
  const learned = { n: win.learned, l: win.kana ? copy.stats.chars : copy.stats.words };
  const points = { n: win.points, l: copy.stats.points };
  const stats =
    win.variant === 'streak'
      ? [{ n: win.streak, l: copy.stats.streak }, learned, points]
      : [learned, points, { n: win.studyDays, l: copy.stats.days }];

  return (
    <Dialog open={open} onClose={onClose} label={title}>
      <PromptHeader
        icon={win.variant === 'streak' ? 'streak' : 'achievement'}
        overline={text.overline}
        title={title}
        body={text.body}
      />
      <dl className="m-0 grid grid-cols-3 gap-2">
        {stats.map((s) => (
          <div
            key={s.l}
            className="bg-card-selected-bg flex flex-col-reverse rounded-lg px-1 py-2 text-center"
          >
            <dt className="text-muted-foreground text-caption">{s.l}</dt>
            <dd className="text-brand-foreground text-h3 m-0">{s.n}</dd>
          </div>
        ))}
      </dl>
      <ul className="m-0 flex list-none flex-col gap-2 p-0">
        {text.benefits.map((benefit) => (
          <li key={benefit} className="text-body-sm flex items-center gap-2">
            <Icon name="check" className="text-brand-foreground" />
            {benefit}
          </li>
        ))}
      </ul>
      {!online && <Notice tone="warn">{copy.offline}</Notice>}
      {problem?.kind === 'again' && <Notice tone="info">{vi.auth.googleOnly.again}</Notice>}
      {problem?.kind === 'failed' && (
        <Notice
          tone="danger"
          details={<ErrorDetails key={problem.report} report={problem.report} />}
        >
          {vi.auth.googleOnly.fail}
        </Notice>
      )}
      <Button
        size="lg"
        className="flex-none gap-3"
        disabled={busy || !online}
        aria-busy={busy}
        onClick={() => void run()}
      >
        <span className="bg-surface flex size-7 flex-none items-center justify-center rounded-sm">
          <Image src="/brand/google-g.svg" alt="" width={18} height={18} />
        </span>
        {busy ? vi.auth.googleOpening : text.cta}
      </Button>
      <Button
        variant="secondary"
        size="lg"
        className="text-muted-foreground flex-none border-transparent bg-transparent"
        onClick={onClose}
      >
        {copy.later}
      </Button>
      <ConsentNote />
    </Dialog>
  );
}
