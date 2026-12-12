import Link from 'next/link';
import { Icon } from '@/components/ui/icon';
import { cn } from '@/lib/utils/cn';

export function Section({
  title,
  children,
  className,
}: {
  title?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={cn('border-border bg-surface rounded-[20px] border px-4 py-2', className)}>
      {title && (
        <h2 className="text-muted-foreground m-0 pt-2.5 pb-1 text-[11px] font-semibold tracking-[0.08em] uppercase">
          {title}
        </h2>
      )}
      <div className="flex flex-col">{children}</div>
    </section>
  );
}

const rowClass =
  'border-border focus-visible:outline-focus flex min-h-14 w-full items-center gap-3 py-3 text-left text-[15px] focus-visible:outline-2 [&:not(:first-child)]:border-t';

interface RowProps {
  label: string;
  value?: string;
  tone?: 'default' | 'danger';
  /** Draws the chevron that says "opens something". */
  chevron?: boolean;
}

function RowBody({ label, value, tone = 'default', chevron = true }: RowProps) {
  return (
    <>
      <span className={cn('flex-1 font-medium', tone === 'danger' && 'text-error')}>{label}</span>
      {value && (
        <span className="text-muted-foreground max-w-[60%] truncate text-[13px]">{value}</span>
      )}
      {chevron && <Icon name="chevron" size={16} className="text-tertiary-foreground" />}
    </>
  );
}

export function ActionRow({ onClick, ...props }: RowProps & { onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className={`${rowClass} bg-transparent`}>
      <RowBody {...props} />
    </button>
  );
}

export function LinkRow({ href, ...props }: RowProps & { href: string }) {
  return (
    <Link href={href} className={rowClass}>
      <RowBody {...props} />
    </Link>
  );
}

/** A row that shows a value and does nothing when pressed. */
export function StaticRow(props: Omit<RowProps, 'chevron'>) {
  return (
    <div className={rowClass}>
      <RowBody {...props} chevron={false} />
    </div>
  );
}
