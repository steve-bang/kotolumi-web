import { Icon } from '@/components/ui/icon';
import { vi } from '@/lib/copy/vi';
import type { RealLifeSituation, RealLifeWord } from '@/lib/content/schema';
import { cn } from '@/lib/utils/cn';

const copy = vi.realLife;

type Sign = Extract<RealLifeSituation, { kind: 'sign' }>;
type Menu = Extract<RealLifeSituation, { kind: 'menu' }>;

const BOARD_TONE: Record<Sign['board']['tone'], string> = {
  green: 'bg-sign-green',
  blue: 'bg-sign-blue',
  red: 'bg-sign-red',
  dark: 'bg-sign-dark',
};

/** The sign the learner is looking at, drawn with code (no image to load). */
export function SignBoard({ board, word }: { board: Sign['board']; word: RealLifeWord }) {
  return (
    <div
      role="img"
      aria-label={copy.sign.boardAria(word.ch, copy.sign.tones[board.tone])}
      className={cn(
        'text-sign-text flex items-center justify-center gap-[18px] rounded-2xl px-5 py-[22px] shadow-[inset_0_0_0_4px_var(--sign-frame)]',
        BOARD_TONE[board.tone],
      )}
    >
      <span
        lang="ja"
        className="font-jp text-[clamp(40px,14vw,64px)] leading-none font-bold tracking-[0.04em]"
      >
        {word.ch}
      </span>
      {board.arrow && <Icon name="arrowRight" size={48} bold />}
    </div>
  );
}

/** A paper menu with prices. Words are looked up by code from the group. */
export function MenuBoard({
  title,
  rows,
  words,
}: {
  title: string;
  rows: Menu['rows'];
  words: ReadonlyMap<string, RealLifeWord>;
}) {
  return (
    <div
      role="img"
      aria-label={copy.menu.boardAria}
      className="border-sign-rule-menu bg-sign-paper-menu text-sign-ink rounded-2xl border px-[18px] py-3"
    >
      <div
        lang="ja"
        className="font-jp text-sign-title pb-1.5 text-center text-xs tracking-[0.2em]"
      >
        {title}
      </div>
      {rows.map((row, i) => (
        <div
          key={row.word}
          className={cn(
            'flex items-baseline justify-between py-2',
            i > 0 && 'border-sign-rule border-t border-dashed',
          )}
        >
          <span lang="ja" className="font-jp text-[22px] font-semibold">
            {words.get(row.word)?.ch}
          </span>
          <span className="text-sign-ink-muted text-sm">
            {row.price === 0 ? copy.menu.free : copy.menu.price(row.price)}
          </span>
        </div>
      ))}
    </div>
  );
}

const ACCENT: Record<NonNullable<RealLifeWord['accent']>, string> = {
  red: 'var(--sign-lantern-red)',
  green: 'var(--sign-lantern-green)',
  blue: 'var(--sign-lantern-blue)',
  gold: 'var(--sign-lantern-gold)',
};

/** A station name plate: line colour bar, reading above the kanji, Latin spelling below. */
export function StationSign({ word }: { word: RealLifeWord }) {
  return (
    <div
      role="img"
      aria-label={copy.station.signAria(word.meaning)}
      className="border-sign-rule bg-sign-paper text-sign-ink overflow-hidden rounded-xl border text-center"
    >
      <div className="h-2.5" style={{ background: ACCENT[word.accent ?? 'blue'] }} />
      <div className="px-2 pt-3.5 pb-3">
        <div lang="ja" className="font-jp text-sign-ink-muted text-sm tracking-[0.2em]">
          {word.reading}
        </div>
        <div lang="ja" className="font-jp text-[44px] leading-[1.15] font-bold">
          {word.ch}
        </div>
        <div className="text-sign-ink-muted mt-0.5 text-[13px]">{word.meaning}</div>
      </div>
    </div>
  );
}
