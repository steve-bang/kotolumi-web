import { Icon } from '@/components/ui/icon';
import { vi } from '@/lib/copy/vi';
import type { RealLifeSituation, RealLifeWord } from '@/lib/content/schema';
import { cn } from '@/lib/utils/cn';

const copy = vi.realLife;

type Sign = Extract<RealLifeSituation, { kind: 'sign' }>;
type Menu = Extract<RealLifeSituation, { kind: 'menu' }>;

const BOARD_TONE: Record<Sign['board']['tone'], string> = {
  green: 'bg-[#2E6B4D]',
  blue: 'bg-[#2F5F8F]',
  red: 'bg-[#A84C48]',
  dark: 'bg-[#2D3330]',
};

/** The sign the learner is looking at, drawn with code (no image to load). */
export function SignBoard({ board, word }: { board: Sign['board']; word: RealLifeWord }) {
  return (
    <div
      role="img"
      aria-label={copy.sign.boardAria(word.ch, copy.sign.tones[board.tone])}
      className={cn(
        'flex items-center justify-center gap-[18px] rounded-2xl px-5 py-[22px] text-white shadow-[inset_0_0_0_4px_rgb(255_255_255/0.2)]',
        BOARD_TONE[board.tone],
      )}
    >
      <span
        lang="ja"
        className="font-jp text-[clamp(40px,14vw,64px)] leading-none font-bold tracking-[0.04em]"
      >
        {word.ch}
      </span>
      {board.arrow && <Icon name="arrowRight" size={44} strokeWidth={2.4} />}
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
      className="rounded-2xl border border-[#E8D7A8] bg-[#FBF6EA] px-[18px] py-3"
    >
      <div lang="ja" className="font-jp text-warn-ink pb-1.5 text-center text-xs tracking-[0.2em]">
        {title}
      </div>
      {rows.map((row, i) => (
        <div
          key={row.word}
          className={cn(
            'flex items-baseline justify-between py-2',
            i > 0 && 'border-line-strong border-t border-dashed',
          )}
        >
          <span lang="ja" className="font-jp text-[22px] font-semibold">
            {words.get(row.word)?.ch}
          </span>
          <span className="text-ink-muted text-sm">
            {row.price === 0 ? copy.menu.free : copy.menu.price(row.price)}
          </span>
        </div>
      ))}
    </div>
  );
}

const ACCENT: Record<NonNullable<RealLifeWord['accent']>, string> = {
  red: '#C0504D',
  green: '#8AA43C',
  blue: '#3E7CB1',
  gold: '#D9A441',
};

/** A station name plate: line colour bar, reading above the kanji, Latin spelling below. */
export function StationSign({ word }: { word: RealLifeWord }) {
  return (
    <div
      role="img"
      aria-label={copy.station.signAria(word.meaning)}
      className="border-line-strong overflow-hidden rounded-xl border bg-white text-center"
    >
      <div className="h-2.5" style={{ background: ACCENT[word.accent ?? 'blue'] }} />
      <div className="px-2 pt-3.5 pb-3">
        <div lang="ja" className="font-jp text-ink-muted text-sm tracking-[0.2em]">
          {word.reading}
        </div>
        <div lang="ja" className="font-jp text-[44px] leading-[1.15] font-bold">
          {word.ch}
        </div>
        <div className="text-ink-muted mt-0.5 text-[13px]">{word.meaning}</div>
      </div>
    </div>
  );
}
