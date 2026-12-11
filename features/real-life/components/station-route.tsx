import { vi } from '@/lib/copy/vi';
import type { RealLifeWord } from '@/lib/content/schema';
import { cn } from '@/lib/utils/cn';

const copy = vi.realLife.station;

function Stop({
  label,
  kind,
  ja,
}: {
  label: string;
  kind: 'passed' | 'current' | 'target';
  ja?: boolean;
}) {
  return (
    <span className="flex flex-col items-center gap-1">
      <span
        className={cn(
          'size-3.5 rounded-full',
          kind === 'passed' && 'bg-brand',
          kind === 'current' && 'border-brand box-border border-[3px] bg-white',
          kind === 'target' && 'bg-line-strong',
        )}
      />
      <span lang={ja ? 'ja' : undefined} className={cn(ja && 'font-jp')}>
        {label}
      </span>
    </span>
  );
}

/** Where the train is: the station just passed, the unknown one ("?"), and the announced one. */
export function StationRoute({ from, target }: { from?: RealLifeWord; target: RealLifeWord }) {
  return (
    <div
      role="img"
      aria-label={copy.routeAria}
      className="text-ink-muted flex items-center gap-1.5 text-[13px]"
    >
      {from && (
        <>
          <Stop kind="passed" label={from.reading} ja />
          <span className="bg-brand-light mb-5 h-[3px] flex-1" />
        </>
      )}
      <Stop kind="current" label={copy.pending} />
      <span className="bg-line mb-5 h-[3px] flex-1" />
      <Stop kind="target" label={target.reading} ja />
    </div>
  );
}
