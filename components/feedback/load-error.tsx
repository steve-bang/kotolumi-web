import { CARD } from '@/components/ui/card';
import { cn } from '@/lib/utils/cn';
import { Button } from '@/components/ui/button';
import { vi } from '@/lib/copy/vi';
import type { AppError } from '@/lib/errors/app-error';

/** Inline error with a retry action, for a screen whose data failed to load. */
export function LoadError({
  title,
  error,
  onRetry,
}: {
  title: string;
  error: AppError;
  onRetry: () => void;
}) {
  return (
    <div role="alert" className={cn(CARD, 'm-4 flex flex-col items-center gap-3 text-center')}>
      <h2 className="text-h5 m-0">{title}</h2>
      <p className="text-muted-foreground text-body-sm m-0">{vi.errors[error.code]}</p>
      <Button onClick={onRetry}>{vi.common.retry}</Button>
    </div>
  );
}
