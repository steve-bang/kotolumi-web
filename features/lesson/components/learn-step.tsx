'use client';
import { PRESSABLE_CARD } from '@/components/ui/pressable';
import { useEffect } from 'react';
import { AudioButton } from '@/components/jp/audio-button';
import { glyphSize } from '@/lib/utils/glyph-size';
import { pronounce } from '@/lib/audio/speak';
import { vi } from '@/lib/copy/vi';
import type { LearnStep as LearnStepData } from '@/lib/content/schema';
import { cn } from '@/lib/utils/cn';
import { useUiStore } from '@/stores/ui.store';

interface Props {
  step: LearnStepData;
  /** `word` lessons teach vocabulary: whole words, with a meaning and an example sentence. */
  itemKind?: 'kana' | 'word';
  cursor: number;
  furthest: number;
  onSelect: (index: number) => void;
}

export function LearnStep({ step, itemKind = 'kana', cursor, furthest, onSelect }: Props) {
  const word = itemKind === 'word';
  const {
    romaji: showRomaji,
    autoPronounce,
    setRomaji: setShowRomaji,
    setAutoPronounce,
  } = useUiStore();
  const char = step.chars[cursor]!;

  useEffect(() => {
    if (autoPronounce) pronounce({ text: char.ch, audio: char.audio });
  }, [autoPronounce, char]);

  const pill =
    'inline-flex h-11 items-center rounded-full text-[13px] focus-visible:outline-2 focus-visible:outline-focus md:border md:px-4';

  return (
    <div className="animate-step-in flex flex-col gap-3.5 md:gap-5">
      <h1 className="m-0 text-xl font-semibold md:text-2xl">{step.title}</h1>

      {step.note && (
        <p className="bg-card-selected-bg text-brand-foreground m-0 rounded-2xl px-4 py-3 text-[14px] leading-relaxed">
          <strong>{vi.lesson.noteLabel}: </strong>
          {step.note}
        </p>
      )}

      <div
        role="group"
        aria-label={word ? vi.lesson.pickWord : vi.lesson.pickChar}
        className="flex gap-1.5 md:gap-2"
      >
        {step.chars.map((c, i) => (
          <button
            key={c.code}
            type="button"
            lang={word ? undefined : 'ja'}
            aria-label={word ? `${i + 1}. ${c.ch}` : undefined}
            aria-pressed={i === cursor}
            onClick={() => onSelect(i)}
            className={cn(
              PRESSABLE_CARD,
              'font-jp text-brand-foreground focus-visible:outline-focus h-[60px] min-w-11 flex-1 rounded-[14px] border-2 focus-visible:outline-2 focus-visible:outline-offset-2',
              word ? 'text-base font-semibold' : 'text-[28px]',
              i === cursor ? 'border-border-brand bg-brand-subtle' : 'border-border bg-surface',
            )}
          >
            {word ? i + 1 : c.ch}
          </button>
        ))}
      </div>

      <section className="border-border bg-surface flex flex-col items-center gap-2 rounded-3xl border px-4 py-6 md:py-8">
        <div
          key={char.code}
          lang="ja"
          className={cn(
            'animate-step-in font-jp text-brand-foreground text-center leading-[1.1] [overflow-wrap:anywhere]',
            glyphSize(char.ch, 'hero'),
          )}
        >
          {char.ch}
        </div>
        <div className="min-h-[33px] text-[22px] font-semibold">
          {showRomaji ? char.romaji : ''}
        </div>
        <p
          className={cn(
            'm-0 max-w-[280px] text-center leading-[1.55] md:max-w-[420px]',
            word ? 'text-foreground text-lg font-semibold' : 'text-muted-foreground text-sm',
          )}
        >
          {char.hint}
        </p>
        {word && char.example && (
          <p className="text-muted-foreground m-0 max-w-[320px] text-center text-sm leading-[1.55] md:max-w-[460px]">
            <span className="sr-only">{vi.lesson.exampleLabel}: </span>
            <span lang="ja" className="font-jp">
              {char.example}
            </span>
          </p>
        )}
        <AudioButton
          text={char.ch}
          audio={char.audio}
          label={vi.lesson.listen}
          className="mt-1.5"
        />
      </section>

      <div className="text-muted-foreground flex items-center justify-between gap-2 text-[13px]">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            role="switch"
            aria-checked={showRomaji}
            onClick={() => setShowRomaji(!showRomaji)}
            className={cn(
              pill,
              showRomaji
                ? 'border-border-brand md:bg-card-selected-bg md:text-brand-foreground md:font-semibold'
                : 'border-border',
            )}
          >
            {vi.lesson.romaji(showRomaji)}
          </button>
          <button
            type="button"
            role="switch"
            aria-checked={autoPronounce}
            onClick={() => setAutoPronounce(!autoPronounce)}
            className={cn(
              pill,
              'hidden md:inline-flex',
              autoPronounce
                ? 'border-border-brand bg-card-selected-bg text-brand-foreground font-semibold'
                : 'border-border',
            )}
          >
            {vi.lesson.autoPronounce(autoPronounce)}
          </button>
        </div>
        <span>{vi.lesson.seen(furthest + 1, step.chars.length, word ? 'từ' : 'chữ')}</span>
      </div>
    </div>
  );
}
