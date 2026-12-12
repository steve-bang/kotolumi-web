'use client';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { vi } from '@/lib/copy/vi';
import type { RealLifeSituation, RealLifeWord } from '@/lib/content/schema';
import { cn } from '@/lib/utils/cn';
import { SignBoard } from './boards';
import { Prompt, Tip } from './focus-page';

const copy = vi.realLife;

type Sign = Extract<RealLifeSituation, { kind: 'sign' }>;

interface Props {
  situation: Sign;
  words: ReadonlyMap<string, RealLifeWord>;
  /** Label of the main button ("Tiếp tục", or "Hoàn thành nhóm …" on the last one). */
  continueLabel: string;
  onContinue: () => void;
}

/** Read the sign, then tap the cards to see how each word is read and what it means. */
export function SignView({ situation, words, continueLabel, onContinue }: Props) {
  const [revealed, setRevealed] = useState<ReadonlySet<string>>(new Set());
  const answer = words.get(situation.answer)!;
  const cards = [answer, words.get(situation.other)!];

  return (
    <>
      <Prompt label={situation.scene}>{situation.prompt}</Prompt>
      <SignBoard board={situation.board} word={answer} />
      <div role="group" aria-label={copy.sign.cardsAria} className="flex flex-col gap-3">
        {cards.map((w) => {
          const open = revealed.has(w.code);
          return (
            <button
              key={w.code}
              type="button"
              aria-pressed={open}
              onClick={() => setRevealed((r) => new Set(r).add(w.code))}
              className={cn(
                'focus-visible:outline-focus flex min-h-16 w-full items-center gap-3 rounded-lg border-2 px-4 py-2 text-left focus-visible:outline-2 focus-visible:outline-offset-2',
                open ? 'border-border-brand bg-card-selected-bg' : 'border-border bg-surface',
              )}
            >
              <span lang="ja" className="font-jp text-h3 min-w-[84px] font-bold">
                {w.ch}
              </span>
              <span className="flex-1">
                <span className="text-muted-foreground text-body-sm block">
                  {open ? `${w.reading} · ${w.romaji}` : copy.sign.revealHint}
                </span>
                <span className="text-body mt-px block font-semibold">
                  {open ? w.meaning : copy.sign.hidden}
                </span>
              </span>
            </button>
          );
        })}
      </div>
      {situation.tip && <Tip label={copy.situation.tipSign}>{situation.tip}</Tip>}
      <div className="flex-1" />
      <Button size="lg" onClick={onContinue}>
        {continueLabel}
      </Button>
    </>
  );
}
