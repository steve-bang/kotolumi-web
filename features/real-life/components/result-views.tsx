import { Icon } from '@/components/ui/icon';
import { ButtonLink } from '@/components/ui/button';
import { vi } from '@/lib/copy/vi';
import type { RealLifeWord } from '@/lib/content/schema';
import { ROUTES } from '@/lib/routes';
import { StationSign } from './boards';
import { FocusPage } from './focus-page';

const copy = vi.realLife.result;

interface Common {
  /** Where the main button goes: the next situation, or the hub after the last one. */
  nextHref: string;
  nextLabel: string;
}

function Check({ size }: { size: 'lg' | 'md' }) {
  return (
    <div
      className={`bg-brand-subtle text-brand-foreground flex items-center justify-center rounded-full ${size === 'lg' ? 'size-[72px]' : 'size-16'}`}
    >
      <Icon name="check" size={32} bold />
    </div>
  );
}

/** After a menu situation: the words of the menu, now in the review queue. */
export function WordResult({
  answer,
  words,
  nextHref,
  nextLabel,
}: Common & { answer: RealLifeWord; words: RealLifeWord[] }) {
  return (
    <FocusPage>
      <div className="flex-1" />
      <div className="flex flex-col items-center gap-2.5 text-center">
        <Check size="lg" />
        <h1 lang="ja" className="font-jp m-0 text-2xl font-bold">
          {copy.correct(answer.ch)}
        </h1>
        <p className="text-muted-foreground m-0 max-w-[320px] text-sm leading-relaxed">
          {copy.words(words.length)}
        </p>
      </div>
      <section
        aria-label={copy.wordsAria}
        className="border-border bg-surface rounded-[18px] border px-4 py-1"
      >
        <ul className="m-0 list-none p-0">
          {words.map((w, i) => (
            <li
              key={w.code}
              className={`flex items-center gap-3 py-3 ${i > 0 ? 'border-border border-t' : ''}`}
            >
              <span lang="ja" className="font-jp min-w-[84px] text-[22px] font-bold">
                {w.ch}
              </span>
              <span className="text-muted-foreground flex-1 text-sm">
                <span lang="ja">{w.reading}</span> ·{' '}
                <span className="text-foreground font-semibold">{w.meaning}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>
      <p className="text-muted-foreground m-0 text-center text-[13px] leading-normal">
        {copy.queued(words.length)}
      </p>
      <div className="flex-1" />
      <ButtonLink size="lg" href={nextHref}>
        {nextLabel}
      </ButtonLink>
      <ButtonLink size="lg" variant="secondary" href={ROUTES.home}>
        {copy.home}
      </ButtonLink>
    </FocusPage>
  );
}

/** After a station situation: the name plates just met. The answer comes first. */
export function StationResult({
  answer,
  stations,
  nextHref,
  nextLabel,
}: Common & { answer: RealLifeWord; stations: RealLifeWord[] }) {
  return (
    <FocusPage>
      <div className="flex flex-col items-center gap-2 text-center">
        <Check size="md" />
        <h1 lang="ja" className="font-jp m-0 text-[22px] font-bold">
          {copy.correctStation(answer.ch, answer.reading)}
        </h1>
        <p className="text-muted-foreground m-0 text-sm">{copy.stations(stations.length)}</p>
      </div>
      <section
        aria-label={copy.stationsAria}
        className="border-border bg-surface rounded-[18px] border px-3.5 py-1"
      >
        <ul className="m-0 list-none p-0">
          {stations.map((w, i) => (
            <li key={w.code} className={`py-2.5 ${i > 0 ? 'border-border border-t' : ''}`}>
              <StationSign word={w} />
            </li>
          ))}
        </ul>
      </section>
      <div className="flex-1" />
      <ButtonLink size="lg" href={nextHref}>
        {nextLabel}
      </ButtonLink>
    </FocusPage>
  );
}
