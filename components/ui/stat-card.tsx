import { cn } from '@/lib/utils/cn';

/** Small card of label/value rows, e.g. the lessons, points and streak of one data set. */
export function StatCard({
  title,
  subtitle,
  rows,
  highlight,
}: {
  title: string;
  subtitle: string;
  rows: readonly (readonly [label: string, value: string])[];
  highlight?: boolean;
}) {
  return (
    <section
      aria-label={title}
      className={cn(
        'min-w-0 rounded-2xl border p-3.5 text-[13px]',
        highlight ? 'border-border-brand bg-card-selected-bg' : 'border-border bg-surface',
      )}
    >
      <h2 className="m-0 text-[13px] font-semibold">{title}</h2>
      <p className="text-muted-foreground m-0 mb-2 truncate text-[11px]">{subtitle}</p>
      <dl className="m-0 flex flex-col gap-1.5">
        {rows.map(([label, value]) => (
          <div key={label} className="flex items-baseline justify-between gap-2">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="m-0 font-semibold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
