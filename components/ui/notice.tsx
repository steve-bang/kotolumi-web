import { cn } from '@/lib/utils/cn';
import { Icon, type IconName } from './icon';

type Tone = 'danger' | 'warn' | 'info';

const tones: Record<Tone, { box: string; icon: IconName }> = {
  danger: { box: 'border-[#e3bdba] bg-danger-bg text-danger-ink', icon: 'alert' },
  warn: { box: 'border-transparent bg-warn-bg text-warn-ink', icon: 'alert' },
  info: { box: 'border-brand-tint bg-brand-soft text-brand-deep', icon: 'info' },
};

/** Inline message. Errors and warnings are announced to screen readers; info is not. */
export function Notice({
  tone,
  children,
  className,
}: {
  tone: Tone;
  children: React.ReactNode;
  className?: string;
}) {
  const t = tones[tone];
  return (
    <div
      role={tone === 'info' ? 'status' : 'alert'}
      className={cn(
        'flex items-start gap-2.5 rounded-[14px] border px-3.5 py-3 text-[13px] leading-normal',
        t.box,
        className,
      )}
    >
      <Icon name={t.icon} size={18} className="mt-px flex-none" />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
