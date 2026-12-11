import type { RealLifeGroup, RealLifeSituation, Roadmap } from '@/lib/content/schema';

/** The words a learner meets in a situation: they land in the word book and the review queue. */
export function situationWords(s: RealLifeSituation): string[] {
  switch (s.kind) {
    case 'sign':
      return [s.answer, s.other];
    case 'menu':
      return s.rows.map((r) => r.word);
    case 'station':
      return s.options;
  }
}

/** Opens once every lesson of the phase is done. A phase without lessons yet stays closed. */
export function isPhaseDone(
  roadmap: Roadmap,
  phaseNumber: number,
  completedLessons: ReadonlySet<string>,
): boolean {
  const phase = roadmap.phases.find((p) => p.number === phaseNumber);
  const lessons = phase?.units.flatMap((u) => u.lessons) ?? [];
  return lessons.length > 0 && lessons.every((l) => completedLessons.has(l.code));
}

export interface HubInput {
  groups: readonly RealLifeGroup[];
  /** Codes of the finished situations. */
  finished: ReadonlySet<string>;
  roadmap: Roadmap;
  completedLessons: ReadonlySet<string>;
  /** Remote Config switch that opens every group (testing, early access). */
  unlockAll: boolean;
}

export interface HubGroup {
  code: string;
  title: string;
  blurb: string;
  glyph: string;
  tone: RealLifeGroup['tone'];
  done: number;
  total: number;
  /** Phase number that opens the group, or null when it is open. */
  lockedUntilPhase: number | null;
  /** Where "continue" goes: the first unfinished situation, or the first one when all are done. */
  nextSituation: string;
}

export interface HubModel {
  groups: HubGroup[];
  /** Different words met in finished situations. */
  wordsMet: number;
}

/** Everything the hub shows. Pure. */
export function buildHub(i: HubInput): HubModel {
  const met = new Set<string>();
  const groups = i.groups.map((g): HubGroup => {
    const done = g.situations.filter((s) => i.finished.has(s.code));
    for (const s of done) situationWords(s).forEach((w) => met.add(w));
    const phase = g.unlock?.phase ?? null;
    const open = phase === null || i.unlockAll || isPhaseDone(i.roadmap, phase, i.completedLessons);
    return {
      code: g.code,
      title: g.title,
      blurb: g.blurb,
      glyph: g.glyph,
      tone: g.tone,
      done: done.length,
      total: g.situations.length,
      lockedUntilPhase: open ? null : phase,
      nextSituation: (g.situations.find((s) => !i.finished.has(s.code)) ?? g.situations[0]!).code,
    };
  });
  return { groups, wordsMet: met.size };
}

/** What follows a finished situation: the next one in the group, or null after the last. */
export function nextAfter(group: RealLifeGroup, situationCode: string): RealLifeSituation | null {
  const i = group.situations.findIndex((s) => s.code === situationCode);
  return group.situations[i + 1] ?? null;
}
