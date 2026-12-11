import { Button } from '@/components/ui/button';
import { vi } from '@/lib/copy/vi';

interface Props {
  nextLabel: string;
  nextDisabled?: boolean;
  nextVariant?: 'primary' | 'danger';
  onBack: () => void;
  onNext: () => void;
  /** Shown only on the lecture: lets the learner go straight to the cards. */
  onSkip?: () => void;
}

export function LessonFooter({
  nextLabel,
  nextDisabled,
  nextVariant = 'primary',
  onBack,
  onNext,
  onSkip,
}: Props) {
  return (
    <footer className="border-line bg-surface border-t px-4 pt-3 pb-[calc(12px+env(safe-area-inset-bottom,0px))]">
      {onSkip && (
        <div className="mx-auto mb-2 flex w-full max-w-[560px] justify-center">
          <button
            type="button"
            onClick={onSkip}
            className="text-ink-muted focus-visible:outline-brand h-11 px-3 text-[13px] underline focus-visible:outline-2"
          >
            {vi.lesson.lectureSkip}
          </button>
        </div>
      )}
      <div className="mx-auto flex w-full max-w-[560px] gap-3">
        <Button
          variant="secondary"
          onClick={onBack}
          className="border-line text-ink-muted text-sm font-medium"
        >
          {vi.lesson.back}
        </Button>
        <Button variant={nextVariant} onClick={onNext} disabled={nextDisabled} className="flex-1">
          {nextLabel}
        </Button>
      </div>
    </footer>
  );
}
