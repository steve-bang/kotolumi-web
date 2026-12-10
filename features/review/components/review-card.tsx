import { AudioButton } from '@/components/jp/audio-button';
import { vi } from '@/lib/copy/vi';
import type { CharInfo } from '@/lib/content/schema';
import { cn } from '@/lib/utils/cn';

interface Props {
  info: CharInfo;
  revealed: boolean;
  /** Larger on phones (full screen), tighter inside the desktop panel. */
  className?: string;
}

/** The card: the character, and after "Hiện đáp án" its reading and an example. */
export function ReviewCard({ info, revealed, className }: Props) {
  return (
    <section
      aria-label={vi.review.cardAria}
      className={cn('flex flex-col items-center justify-center gap-2 text-center', className)}
    >
      <div className="text-ink-muted text-[13px]">{vi.review.question}</div>
      <div lang="ja" className="font-jp text-brand-deep text-[112px] leading-[1.15] md:text-[96px]">
        {info.ch}
      </div>
      <div className="bg-line my-1.5 h-px w-4/5 md:w-full" />
      {revealed ? (
        <>
          <div className="text-[32px] font-semibold md:text-[28px]">{info.romaji}</div>
          {info.example && (
            <div lang="ja" className="font-jp text-ink-muted text-base">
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
