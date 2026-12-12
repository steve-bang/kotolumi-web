import { cn } from '@/lib/utils/cn';

interface Props {
  value: number; // 0–100
  label: string;
  className?: string;
  /** Keeps a sliver visible for very small values, like the design. */
  minVisible?: boolean;
}

export function ProgressBar({ value, label, className, minVisible }: Props) {
  const v = Math.min(100, Math.max(0, Math.round(value)));
  return (
    <div
      role="progressbar"
      aria-valuenow={v}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
      className={cn('bg-progress-track h-2 overflow-hidden rounded-full', className)}
    >
      <div
        className="bg-progress ease-emphasized h-full transition-[width] duration-(--motion-slower)"
        style={{ width: `${v}%`, minWidth: minVisible && v > 0 ? 8 : undefined }}
      />
    </div>
  );
}
