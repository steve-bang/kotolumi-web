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
    <div
      role="alert"
      className="border-border bg-surface m-4 flex flex-col items-center gap-3 rounded-2xl border p-6 text-center"
    >
      <h2 className="m-0 text-base font-semibold">{title}</h2>
      <p className="text-muted-foreground m-0 text-sm leading-normal">{vi.errors[error.code]}</p>
      <Button onClick={onRetry}>{vi.common.retry}</Button>
    </div>
  );
}
