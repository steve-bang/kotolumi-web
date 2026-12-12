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
        'text-body-sm min-w-0 rounded-xl border p-4',
        highlight ? 'border-border-brand bg-card-selected-bg' : 'border-border bg-surface',
      )}
    >
      <h2 className="text-label m-0">{title}</h2>
      <p className="text-muted-foreground text-caption m-0 mb-2 truncate">{subtitle}</p>
      <dl className="m-0 flex flex-col gap-2">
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
