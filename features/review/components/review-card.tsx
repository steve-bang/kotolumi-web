import { AudioButton } from '@/components/jp/audio-button';
import { glyphSize } from '@/lib/utils/glyph-size';
import { vi } from '@/lib/copy/vi';
import type { CharInfo } from '@/lib/content/schema';
import { cn } from '@/lib/utils/cn';

interface Props {
  info: CharInfo;
  revealed: boolean;
  /** Tapping the card shows the answer; the button below does the same for the keyboard. */
  onReveal: () => void;
  /** Larger on phones (full screen), tighter inside the desktop panel. */
  className?: string;
}

/** The card: the character, and after "Hiện đáp án" its reading and an example. */
export function ReviewCard({ info, revealed, onReveal, className }: Props) {
  return (
    <section
      aria-label={vi.review.cardAria}
      onClick={revealed ? undefined : onReveal}
      className={cn(
        'flex flex-col items-center justify-center gap-2 text-center',
        revealed ? 'animate-flip-in' : 'animate-step-in cursor-pointer',
        className,
      )}
    >
      <div className="text-muted-foreground text-[13px]">
        {info.kind === 'word' ? vi.review.questionWord : vi.review.question}
      </div>
      <div
        lang="ja"
        className={cn(
          'font-jp text-brand-foreground text-center leading-[1.15] [overflow-wrap:anywhere]',
          glyphSize(info.ch, 'card'),
        )}
      >
        {info.ch}
      </div>
      <div className="bg-muted my-1.5 h-px w-4/5 md:w-full" />
      {revealed ? (
        <>
          <div className="text-[32px] font-semibold md:text-[28px]">{info.romaji}</div>
          {info.kind === 'word' && info.hint && info.hint !== info.example && (
            <div className="text-foreground text-lg font-semibold">{info.hint}</div>
          )}
          {info.example && (
            <div lang="ja" className="font-jp text-muted-foreground text-base">
              {info.example}
            </div>
          )}
          <AudioButton
            iconOnly
            text={info.ch}
            audio={info.audio}
            label={vi.review.listen(info.romaji)}
            className="mt-2 md:size-11"
          />
        </>
      ) : (
        // Keeps the card height steady so the controls below do not jump on reveal.
        <div aria-hidden="true" className="h-[120px] md:h-[110px]" />
      )}
    </section>
  );
}
