import { cn } from '@/lib/utils/cn';

export function Skeleton({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" className={cn('bg-muted animate-skeleton rounded-[10px]', className)} />
  );
}
