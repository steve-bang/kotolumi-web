import { cn } from '@/lib/utils/cn';
import { Icon, type IconName } from './icon';

type Tone = 'danger' | 'warn' | 'info';

const tones: Record<Tone, { box: string; icon: IconName }> = {
  danger: { box: 'border-error/30 bg-error-bg text-error', icon: 'alert' },
  warn: { box: 'border-transparent bg-warning-bg text-warning', icon: 'alert' },
  info: { box: 'border-brand-subtle bg-card-selected-bg text-brand-foreground', icon: 'info' },
};

/** Inline message. Errors and warnings are announced to screen readers; info is not. */
export function Notice({
  tone,
  children,
  details,
  className,
}: {
  tone: Tone;
  children: React.ReactNode;
  /** Extra controls under the message, kept outside the announced region. */
  details?: React.ReactNode;
  className?: string;
}) {
  const t = tones[tone];
  return (
    <div
      className={cn(
        'text-body-sm flex items-start gap-3 rounded-lg border px-4 py-3',
        t.box,
        className,
      )}
    >
      <Icon name={t.icon} className="mt-px" />
      <div className="min-w-0 flex-1">
        <div role={tone === 'info' ? 'status' : 'alert'}>{children}</div>
        {details}
      </div>
    </div>
  );
}
