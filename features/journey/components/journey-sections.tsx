import Link from 'next/link';
import { ButtonLink } from '@/components/ui/button';
import { CONFIG } from '@/lib/config/keys';
import { useConfig } from '@/lib/config/use-config';
import { vi } from '@/lib/copy/vi';
import { ROUTES } from '@/lib/routes';
import type { AchievementStatus } from '@/lib/journey/achievements';
import type { JourneyModel, MasteryBar } from '@/lib/journey/model';
import { cn } from '@/lib/utils/cn';

const copy = vi.journey;

const card = 'border-border rounded-[20px] border bg-surface p-5 md:p-6';

function Bar({ kana }: { kana?: MasteryBar }) {
  return (
    <div className="bg-subtle flex h-3 flex-1 overflow-hidden rounded-full" aria-hidden="true">
      {kana && (
        <>
          <div className="bg-primary" style={{ width: `${kana.percent.mastered}%` }} />
          <div className="bg-progress" style={{ width: `${kana.percent.learning}%` }} />
          <div className="bg-achievement-border" style={{ width: `${kana.percent.review}%` }} />
        </>
      )}
    </div>
  );
}

/** How well the learner remembers what was learned. Only Kana has data until later phases. */
export function MasteryCard({ kana }: { kana: MasteryBar }) {
  const kanaNote =
    kana.mastered > 0
      ? copy.masteredCount(kana.mastered, kana.learning + kana.review)
      : copy.learningCount(kana.learned);
  const rows = [
    { name: copy.skill.kana, bar: kana, note: kanaNote },
    { name: copy.skill.vocab, note: copy.notUnlocked },
    { name: copy.skill.grammar, note: copy.notUnlocked },
    { name: copy.skill.kanji, note: copy.notUnlocked },
    { name: copy.skill.listen, note: copy.noData },
  ];
  const legend = [
    { label: copy.legend.mastered, cls: 'bg-primary' },
    { label: copy.legend.learning, cls: 'bg-progress' },
    { label: copy.legend.review, cls: 'bg-achievement-border' },
    { label: copy.legend.unlearned, cls: 'border border-border-strong bg-subtle' },
  ];
  return (
    <section aria-label={copy.masteryTitle} className={cn(card, 'flex flex-col gap-3.5')}>
      <div>
        <h2 className="m-0 text-lg font-semibold">{copy.masteryTitle}</h2>
        <p className="text-muted-foreground mt-1 mb-0 text-[13px]">{copy.masteryNote}</p>
      </div>
      {rows.map((r) => (
        <div key={r.name} className="flex flex-wrap items-center gap-x-3.5 gap-y-1">
          <div className="w-[84px] flex-none text-sm font-medium">{r.name}</div>
          <Bar kana={r.bar} />
          <div className="text-muted-foreground w-full text-xs sm:w-[140px] sm:text-right">
            {r.note}
          </div>
        </div>
      ))}
      <div className="text-muted-foreground flex flex-wrap gap-4 pt-1 text-xs">
        {legend.map((l) => (
          <span key={l.label} className="inline-flex items-center">
            <span
              aria-hidden="true"
              className={cn('mr-1.5 inline-block size-2.5 rounded-[3px]', l.cls)}
            />
            {l.label}
          </span>
        ))}
      </div>
    </section>
  );
}

export function AchievementGrid({ items }: { items: AchievementStatus[] }) {
  return (
    <section aria-label={copy.achievementsTitle} className={card}>
      <h2 className="m-0 mb-3.5 text-lg font-semibold">{copy.achievementsTitle}</h2>
      <ul className="m-0 grid list-none grid-cols-1 gap-3 p-0 min-[420px]:grid-cols-2 md:grid-cols-[repeat(auto-fill,minmax(180px,1fr))]">
        {items.map((a) => (
          <li
            key={a.id}
            className={cn(
              'flex flex-col gap-1.5 rounded-2xl border p-3.5',
              a.unlocked
                ? 'bg-achievement-bg border-achievement-border'
                : 'border-border bg-subtle',
            )}
          >
            <div className="text-sm font-semibold">{copy.achievement[a.id].name}</div>
            <div className="text-muted-foreground text-xs">{copy.achievement[a.id].desc}</div>
            <div
              className={cn(
                'text-[11px] font-semibold',
                a.unlocked ? 'text-achievement-text' : 'text-muted-foreground',
              )}
            >
              {a.unlocked ? copy.unlocked : copy.locked(a.value, a.target)}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function StudyCalendar({
  month,
  streak,
}: {
  month: JourneyModel['month'];
  streak: JourneyModel['streak'];
}) {
  return (
    <section aria-label={copy.calendarAria} className={card}>
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="m-0 text-lg font-semibold">{copy.month(month.month, month.year)}</h2>
        <span className="text-muted-foreground text-xs">
          {copy.streakLine(streak.current, streak.longest)}
        </span>
      </div>
      <div
        aria-hidden="true"
        className="text-muted-foreground mb-1.5 grid grid-cols-7 gap-1.5 text-center text-[11px]"
      >
        {copy.weekdays.map((d) => (
          <span key={d}>{d}</span>
        ))}
      </div>
      <ol className="m-0 grid list-none grid-cols-7 gap-1.5 p-0">
        {Array.from({ length: month.leadingBlanks }, (_, k) => (
          <li key={`b${k}`} aria-hidden="true" />
        ))}
        {month.cells.map((c) => (
          <li
            key={c.day}
            aria-label={copy.dayAria(c.day, c.studied)}
            className={cn(
              'flex aspect-square items-center justify-center rounded-[10px] text-xs',
              c.studied
                ? 'bg-button-primary-bg text-button-primary-text'
                : c.future
                  ? 'text-muted-foreground'
                  : 'bg-background text-foreground',
              c.today ? 'outline-foreground font-bold outline-2' : 'font-medium',
            )}
          >
            {c.day}
          </li>
        ))}
      </ol>
      <div className="text-muted-foreground mt-3 flex gap-4 text-xs">
        <span className="inline-flex items-center">
          <span
            aria-hidden="true"
            className="bg-button-primary-bg mr-1.5 inline-block size-2.5 rounded-[3px]"
          />
          {copy.studied}
        </span>
        <span className="inline-flex items-center">
          <span
            aria-hidden="true"
            className="outline-foreground mr-1.5 inline-block size-2.5 rounded-[3px] outline-2"
          />
          {copy.today}
        </span>
      </div>
    </section>
  );
}

/** Guest reminder: the two ways to keep progress safe (an account, or a file). */
export function KeepProgress() {
  const backupOn = useConfig(CONFIG.featureBackup);
  return (
    <section aria-label={copy.keepAria} className={cn(card, 'flex flex-col gap-3')}>
      <h2 className="m-0 text-lg font-semibold">{copy.keepTitle}</h2>
      <p className="text-muted-foreground m-0 text-[13px] leading-relaxed">
        {backupOn ? copy.keepBody : copy.keepBodyNoBackup}
      </p>
      <div className="flex flex-wrap gap-2">
        <ButtonLink href={ROUTES.register}>{copy.createAccount}</ButtonLink>
        {backupOn && (
          <ButtonLink href={ROUTES.backup} variant="secondary">
            {copy.backup}
          </ButtonLink>
        )}
      </div>
      <Link
        href={ROUTES.settings}
        className="text-brand-foreground focus-visible:outline-focus flex h-11 w-fit items-center text-sm font-semibold focus-visible:outline-2"
      >
        {copy.openSettings}
      </Link>
    </section>
  );
}
