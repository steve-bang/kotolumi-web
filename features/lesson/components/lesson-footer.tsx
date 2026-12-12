import { Button } from '@/components/ui/button';
import { vi } from '@/lib/copy/vi';

interface Props {
  nextLabel: string;
  nextDisabled?: boolean;
  onBack: () => void;
  onNext: () => void;
  /** Shown only on the lecture: lets the learner go straight to the cards. */
  onSkip?: () => void;
}

export function LessonFooter({ nextLabel, nextDisabled, onBack, onNext, onSkip }: Props) {
  return (
    <footer className="border-border bg-surface border-t px-4 pt-3 pb-[calc(12px+env(safe-area-inset-bottom,0px))]">
      {onSkip && (
        <div className="max-w-reading mx-auto mb-2 flex w-full justify-center">
          <button
            type="button"
            onClick={onSkip}
            className="text-muted-foreground focus-visible:outline-focus text-body-sm h-11 px-3 underline focus-visible:outline-2"
          >
            {vi.lesson.lectureSkip}
          </button>
        </div>
      )}
      <div className="max-w-reading mx-auto flex w-full gap-3">
        <Button
          variant="secondary"
          onClick={onBack}
          className="border-border text-muted-foreground text-body-sm font-medium"
        >
          {vi.lesson.back}
        </Button>
        <Button onClick={onNext} disabled={nextDisabled} className="flex-1">
          {nextLabel}
        </Button>
      </div>
    </footer>
  );
}
