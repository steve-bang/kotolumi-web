import { cn } from '@/lib/utils/cn';

interface Props {
  checked: boolean;
  onSelect: () => void;
  title: string;
  description: string;
  /** Small gold badge, e.g. "Đề xuất". */
  badge?: string;
}

/** A radio presented as a card. Wrap several in <OptionGroup>. */
export function OptionCard({ checked, onSelect, title, description, badge }: Props) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={checked}
      onClick={onSelect}
      className={cn(
        'text-ink focus-visible:outline-brand flex min-h-[72px] w-full items-center gap-3.5 rounded-2xl border-2 p-4 text-left focus-visible:outline-2 focus-visible:outline-offset-2',
        checked ? 'border-brand bg-brand-soft' : 'border-line bg-white',
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'flex size-6 flex-none items-center justify-center rounded-full border-2',
          checked ? 'border-brand' : 'border-ink-faint',
        )}
      >
        <span className={cn('size-3 rounded-full', checked ? 'bg-brand' : 'bg-transparent')} />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-[3px]">
        <span className="flex flex-wrap items-center gap-2">
          <span className="text-base font-semibold">{title}</span>
          {badge && (
            <span className="bg-gold-bg text-gold-ink rounded-full px-2 py-0.5 text-[11px] font-semibold">
              {badge}
            </span>
          )}
        </span>
        <span className="text-ink-muted text-[13px] leading-normal">{description}</span>
      </span>
    </button>
  );
}

export function OptionGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-col gap-2.5">
      {children}
    </div>
  );
}
