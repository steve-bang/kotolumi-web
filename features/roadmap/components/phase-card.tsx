import { vi } from '@/lib/copy/vi';
import type { PhaseView, UnitView } from '@/lib/roadmap/roadmap-view';
import { LessonRow } from './lesson-row';

const copy = vi.roadmap;
const LOCK_ICON = 'M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5z';

function Icon({
  d,
  size,
  stroke,
  width = 2,
}: {
  d: string;
  size: number;
  stroke: string;
  width?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={stroke}
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={d} />
    </svg>
  );
}

/** Consecutive finished units collapse into one "Unit 01–02 ✓" row. */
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
      className={`flex flex-none items-center justify-center font-semibold ${tone === 'active' ? 'bg-brand-tint text-brand-deep size-10 rounded-xl' : 'text-ink-muted size-9 rounded-[10px] bg-[#f2f1eb] text-sm'}`}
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
      className="border-brand-light flex flex-col gap-3 rounded-[20px] border-[1.5px] bg-white p-4"
    >
      <div className="flex items-center gap-3">
        <Badge n={phase.number} tone="active" />
        <div className="min-w-0 flex-1">
          <h2 className="m-0 text-base font-semibold [overflow-wrap:anywhere]">{phase.title}</h2>
          <div className="text-ink-muted mt-0.5 text-xs">
            {total !== null ? copy.inProgress(doneCount, total) : copy.writing}
          </div>
        </div>
      </div>
      {collapse(view.units).map((g) =>
        g.kind === 'done' ? (
          <div
            key={g.units[0]!.unit.code}
            className="bg-canvas flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-[13px]"
          >
            <Icon d="M5 12l5 5 9-10" size={16} stroke="#3f6a4e" width={2.4} />
            <span className="flex-1">
              {copy.unitsDone(g.units[0]!.unit.number, g.units.at(-1)!.unit.number)}
            </span>
            <span className="text-ink-muted text-xs">
              {copy.unitsDoneMeta(
                g.units.reduce((n, u) => n + u.doneCount, 0),
                g.units.reduce((n, u) => n + u.lessons.length, 0),
              )}
            </span>
          </div>
        ) : (
          <div key={g.unit.unit.code} className="border-line overflow-hidden rounded-[14px] border">
            <h3 className="bg-brand-soft m-0 px-3.5 py-3 text-sm font-semibold">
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
      className="border-line flex items-center gap-3 rounded-2xl border bg-white px-4 py-3.5"
    >
      <Badge n={phase.number} tone="idle" />
      <div className="min-w-0 flex-1">
        <h2 className="m-0 text-sm font-semibold [overflow-wrap:anywhere]">{phase.title}</h2>
        <div className="text-ink-muted mt-0.5 text-xs">{meta}</div>
      </div>
      <Icon d={done ? 'M5 12l5 5 9-10' : LOCK_ICON} size={16} stroke="#5f6962" />
    </section>
  );
}
