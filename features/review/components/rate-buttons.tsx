import { vi } from '@/lib/copy/vi';
import { GRADES, intervalDaysAfter, type Grade } from '@/lib/srs/grade';
import type { ItemState } from '@/lib/srs/types';
import { cn } from '@/lib/utils/cn';

const STYLE: Record<Grade, string> = {
  again: 'border-[#e7c3c1] bg-[#f8ecec]',
  hard: 'border-[#e8d7a8] bg-[#f7f1e5]',
  good: 'border-brand-light bg-brand-soft',
  easy: 'border-brand-light bg-brand-tint',
};

interface Props {
  item: ItemState;
  intervalsDays: readonly number[];
  onRate: (g: Grade) => void;
}

/** Four self-ratings; the label under each is the real next interval for this card. */
export function RateButtons({ item, intervalsDays, onRate }: Props) {
  return (
    <div>
      <div className="text-ink-muted mb-2.5 text-center text-[13px]">{vi.review.ratePrompt}</div>
      <div className="grid grid-cols-4 gap-2 md:gap-2.5">
        {GRADES.map((g) => {
          const days = intervalDaysAfter(item, g, intervalsDays);
          return (
            <button
              key={g}
              type="button"
              onClick={() => onRate(g)}
              className={cn(
                'text-ink focus-visible:outline-brand flex min-h-16 flex-col items-center justify-center gap-0.5 rounded-[14px] border-[1.5px] p-1 focus-visible:outline-2 focus-visible:outline-offset-2',
                STYLE[g],
              )}
            >
              <span className="text-[15px] font-semibold md:text-sm">{vi.review.grade[g]}</span>
              <span className="text-ink-muted text-[11px] md:text-xs">
                {days === 0 ? vi.review.today : vi.review.days(days)}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
