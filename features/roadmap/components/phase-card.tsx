import { Icon } from '@/components/ui/icon';
import { vi } from '@/lib/copy/vi';
import type { PhaseView, UnitView } from '@/lib/roadmap/roadmap-view';
import { LessonRow } from './lesson-row';

const copy = vi.roadmap;
/** Consecutive finished units collapse into one "Unit 01–02" row. */
function collapse(units: UnitView[]) {
  const out: ({ kind: 'done'; units: UnitView[] } | { kind: 'open'; unit: UnitView })[] = [];
  for (const u of units) {
    const last = out[out.length - 1];
    if (u.complete && last?.kind === 'done') last.units.push(u);
    else if (u.complete) out.push({ kind: 'done', units: [u] });
    else out.push({ kind: 'open', unit: u });
  }
  return out;
}

function Badge({ n, tone }: { n: number; tone: 'active' | 'idle' }) {
  return (
    <div
      className={`flex flex-none items-center justify-center font-semibold ${tone === 'active' ? 'bg-brand-subtle text-brand-foreground size-10 rounded-xl' : 'text-muted-foreground bg-subtle size-9 rounded-[10px] text-sm'}`}
    >
      {copy.phaseNumber(n)}
    </div>
  );
}

/** The phase the learner is on: expanded with its units and lessons. */
export function ActivePhase({ view }: { view: PhaseView }) {
  const { phase, total, doneCount } = view;
  return (
    <section
      aria-label={`Phase ${copy.phaseNumber(phase.number)}`}
      className="border-border-brand bg-surface flex flex-col gap-3 rounded-[20px] border-[1.5px] p-4"
    >
      <div className="flex items-center gap-3">
        <Badge n={phase.number} tone="active" />
        <div className="min-w-0 flex-1">
          <h2 className="m-0 text-base font-semibold [overflow-wrap:anywhere]">{phase.title}</h2>
          <div className="text-muted-foreground mt-0.5 text-xs">
            {total !== null ? copy.inProgress(doneCount, total) : copy.writing}
          </div>
        </div>
      </div>
      {collapse(view.units).map((g) =>
        g.kind === 'done' ? (
          <div
            key={g.units[0]!.unit.code}
            className="bg-background flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-[13px]"
          >
            <Icon name="check" size={16} label={vi.common.done} className="text-success" />
            <span className="flex-1">
              {copy.unitsDone(g.units[0]!.unit.number, g.units.at(-1)!.unit.number)}
            </span>
            <span className="text-muted-foreground text-xs">
              {copy.unitsDoneMeta(
                g.units.reduce((n, u) => n + u.doneCount, 0),
                g.units.reduce((n, u) => n + u.lessons.length, 0),
              )}
            </span>
          </div>
        ) : (
          <div
            key={g.unit.unit.code}
            className="border-border overflow-hidden rounded-[14px] border"
          >
            <h3 className="bg-card-selected-bg m-0 px-3.5 py-3 text-sm font-semibold">
              {copy.unitTitle(g.unit.unit.number, g.unit.unit.title)}
            </h3>
            {g.unit.lessons.map((l) => (
              <LessonRow key={l.entry.code} lesson={l} />
            ))}
          </div>
        ),
      )}
    </section>
  );
}

/** A phase that is finished or not open yet: one collapsed row. */
export function CollapsedPhase({ view }: { view: PhaseView }) {
  const { phase, status, total } = view;
  const done = status === 'done';
  const meta = done
    ? copy.badge.done
    : total === null
      ? copy.writing
      : `${copy.locked} · ${copy.lessonsCount(total)}`;
  return (
    <section
      aria-label={`Phase ${copy.phaseNumber(phase.number)}`}
      className="border-border bg-surface flex items-center gap-3 rounded-2xl border px-4 py-3.5"
    >
      <Badge n={phase.number} tone="idle" />
      <div className="min-w-0 flex-1">
        <h2 className="m-0 text-sm font-semibold [overflow-wrap:anywhere]">{phase.title}</h2>
        <div className="text-muted-foreground mt-0.5 text-xs">{meta}</div>
      </div>
      <Icon name={done ? 'check' : 'lock'} size={16} className="text-muted-foreground" />
    </section>
  );
}
