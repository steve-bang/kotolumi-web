'use client';
import { useEffect } from 'react';
import { AudioButton } from '@/components/jp/audio-button';
import { pronounce } from '@/lib/audio/speak';
import { vi } from '@/lib/copy/vi';
import type { LearnStep as LearnStepData } from '@/lib/content/schema';
import { cn } from '@/lib/utils/cn';
import { useUiStore } from '@/stores/ui.store';

interface Props {
  step: LearnStepData;
  cursor: number;
  furthest: number;
  onSelect: (index: number) => void;
}

export function LearnStep({ step, cursor, furthest, onSelect }: Props) {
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
    'inline-flex h-11 items-center rounded-full text-[13px] focus-visible:outline-2 focus-visible:outline-brand md:border md:px-4';

  return (
    <div className="flex flex-col gap-3.5 md:gap-5">
      <h1 className="m-0 text-xl font-semibold md:text-2xl">{step.title}</h1>

      <div role="group" aria-label={vi.lesson.pickChar} className="flex gap-1.5 md:gap-2">
        {step.chars.map((c, i) => (
          <button
            key={c.code}
            type="button"
            lang="ja"
            aria-pressed={i === cursor}
            onClick={() => onSelect(i)}
            className={cn(
              'font-jp text-brand-deep focus-visible:outline-brand h-[60px] min-w-11 flex-1 rounded-[14px] border-2 text-[28px] focus-visible:outline-2 focus-visible:outline-offset-2',
              i === cursor ? 'border-brand bg-brand-tint' : 'border-line bg-white',
            )}
          >
            {c.ch}
          </button>
        ))}
      </div>

      <section className="border-line bg-surface flex flex-col items-center gap-2 rounded-3xl border px-4 py-6 md:py-8">
        <div
          lang="ja"
          className="font-jp text-brand-deep text-[96px] leading-[1.1] md:text-[120px]"
        >
          {char.ch}
        </div>
        <div className="min-h-[33px] text-[22px] font-semibold">
          {showRomaji ? char.romaji : ''}
        </div>
        <p className="text-ink-muted m-0 max-w-[280px] text-center text-sm leading-[1.55] md:max-w-[420px]">
          {char.hint}
        </p>
        <AudioButton
          text={char.ch}
          audio={char.audio}
          label={vi.lesson.listen}
          className="mt-1.5"
        />
      </section>

      <div className="text-ink-muted flex items-center justify-between gap-2 text-[13px]">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            role="switch"
            aria-checked={showRomaji}
            onClick={() => setShowRomaji(!showRomaji)}
            className={cn(
              pill,
              showRomaji
                ? 'border-brand-light md:bg-brand-soft md:text-brand-deep md:font-semibold'
                : 'border-line',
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
                ? 'border-brand-light bg-brand-soft text-brand-deep font-semibold'
                : 'border-line',
            )}
          >
            {vi.lesson.autoPronounce(autoPronounce)}
          </button>
        </div>
        <span>{vi.lesson.seen(furthest + 1, step.chars.length)}</span>
      </div>
    </div>
  );
}
