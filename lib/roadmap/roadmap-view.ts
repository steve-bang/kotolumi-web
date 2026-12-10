import type { Roadmap, RoadmapLesson, RoadmapPhase, RoadmapUnit } from '@/lib/content/schema';
import type { Progress } from '@/lib/repo';

export type LessonStatus =
  /** Completed at least once. */
  | 'done'
  /** Started, not finished. */
  | 'current'
  /** Unlocked and ready to start. */
  | 'available'
  /** Unlocked but the content is not written yet. */
  | 'soon'
  /** Earlier lessons are not done. */
  | 'locked';

export interface LessonView {
  entry: RoadmapLesson;
  phase: RoadmapPhase;
  unit: RoadmapUnit;
  status: LessonStatus;
  /** Steps finished so far (0 when not started). Capped at the number of steps. */
  stepIndex: number;
  /** 0–100, only for `current`. */
  percent: number | null;
  /** Lessons before this one that are not done yet (drives "Xong 2 bài trước để mở"). */
  pendingBefore: number;
  hasContent: boolean;
}

export interface UnitView {
  unit: RoadmapUnit;
  lessons: LessonView[];
  doneCount: number;
  complete: boolean;
}

export type PhaseStatus = 'done' | 'active' | 'locked';

export interface PhaseView {
  phase: RoadmapPhase;
  status: PhaseStatus;
  /** null while the phase is still being written. */
  total: number | null;
  doneCount: number;
  units: UnitView[];
}

export interface RoadmapView {
  phases: PhaseView[];
  /** Share of all planned lessons that are done, 0–100. */
  overallPercent: number;
  /** The lesson to continue with (in progress, else the next unlocked one with content). */
  next: LessonView | null;
  /** Any lesson started or finished. */
  hasProgress: boolean;
}

/** Pure: roadmap content + the learner's progress → what every screen renders. */
export function buildRoadmapView(
  roadmap: Roadmap,
  progress: ReadonlyMap<string, Progress>,
): RoadmapView {
  let pending = 0; // incomplete lessons met so far, in roadmap order
  let next: LessonView | null = null;

  const phases: PhaseView[] = roadmap.phases.map((phase) => {
    const units: UnitView[] = phase.units.map((unit) => {
      const lessons = unit.lessons.map((entry): LessonView => {
        const p = progress.get(entry.code);
        const hasContent = entry.steps !== undefined;
        const done = p?.completedAt !== undefined;
        const started = !done && (p?.stepIndex ?? 0) > 0;
        const unlocked = pending === 0;

        const status: LessonStatus = done
          ? 'done'
          : !unlocked
            ? 'locked'
            : !hasContent
              ? 'soon'
              : started
                ? 'current'
                : 'available';

        const view: LessonView = {
          entry,
          phase,
          unit,
          status,
          stepIndex: Math.min(p?.stepIndex ?? 0, entry.steps?.length ?? 0),
          percent:
            status === 'current' && entry.steps
              ? Math.min(100, Math.round(((p?.stepIndex ?? 0) / entry.steps.length) * 100))
              : null,
          pendingBefore: pending,
          hasContent,
        };
        if (!next && (status === 'current' || status === 'available')) next = view;
        if (!done) pending += 1;
        return view;
      });
      const doneCount = lessons.filter((l) => l.status === 'done').length;
      return { unit, lessons, doneCount, complete: doneCount === lessons.length };
    });

    const doneCount = units.reduce((n, u) => n + u.doneCount, 0);
    const listed = units.reduce((n, u) => n + u.lessons.length, 0);
    const total = phase.plannedLessons;
    // A phase is done only when every planned lesson exists in the roadmap and is done.
    const isDone = total !== null && listed >= total && doneCount === total;
    return { phase, status: isDone ? 'done' : 'locked', total, doneCount, units };
  });

  // Exactly one phase is "active": the first that is not done. Later ones stay locked.
  const activeIndex = phases.findIndex((p) => p.status !== 'done');
  phases.forEach((p, i) => {
    if (i === activeIndex) p.status = 'active';
  });

  const planned = phases.reduce((n, p) => n + (p.total ?? 0), 0);
  const done = phases.reduce((n, p) => n + p.doneCount, 0);

  return {
    phases,
    overallPercent: planned === 0 ? 0 : Math.round((done / planned) * 100),
    next,
    hasProgress: [...progress.values()].some((p) => p.completedAt !== undefined || p.stepIndex > 0),
  };
}

/** The lesson right after `code` in roadmap order, if its content exists. */
export function lessonAfter(roadmap: Roadmap, code: string): RoadmapLesson | null {
  const all = roadmap.phases.flatMap((p) => p.units.flatMap((u) => u.lessons));
  const i = all.findIndex((l) => l.code === code);
  const next = i >= 0 ? all[i + 1] : undefined;
  return next?.steps ? next : null;
}
