import { Button } from '@/components/ui/button';
import { vi } from '@/lib/copy/vi';

interface Props {
  nextLabel: string;
  nextDisabled?: boolean;
  nextVariant?: 'primary' | 'danger';
  onBack: () => void;
  onNext: () => void;
}

export function LessonFooter({
  nextLabel,
  nextDisabled,
  nextVariant = 'primary',
  onBack,
  onNext,
}: Props) {
  return (
    <footer className="border-line bg-surface border-t px-4 pt-3 pb-[calc(12px+env(safe-area-inset-bottom,0px))]">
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
