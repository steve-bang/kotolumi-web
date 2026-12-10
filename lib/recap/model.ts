import type { DayRecord, SessionRecord } from '@/lib/repo';
import type { ItemState } from '@/lib/srs/types';
import { shiftDay, weekStartOf } from '@/lib/time/local-date';

/** Monday of the last finished week. */
export function recapWeekStart(today: string): string {
  return shiftDay(weekStartOf(today), -7);
}

export interface RecapInput {
  days: readonly DayRecord[];
  sessions: readonly SessionRecord[];
  items: readonly ItemState[];
  /** Monday (yyyy-MM-dd) of the week being summarised. */
  weekStart: string;
  /** Top Leitner box: items there count as mastered. */
  boxCount: number;
  /** How many of the weakest characters to point out. */
  attentionCount: number;
}

export interface RecapModel {
  weekStart: string;
  weekEnd: string;
  activeDays: number;
  minutes: number;
  /** Minutes per weekday, Monday first. */
  bars: { day: string; minutes: number; studied: boolean }[];
  lessons: number;
  points: number;
  /** Share of correct answers in review and practice runs, null when there were none. */
  accuracyPercent: number | null;
  masteredCodes: string[];
  /** Characters missed most often, most missed first. */
  attentionCodes: string[];
  hasActivity: boolean;
}

export function buildRecap(i: RecapInput): RecapModel {
  const weekDays = Array.from({ length: 7 }, (_, k) => shiftDay(i.weekStart, k));
  const byDay = new Map(i.days.map((d) => [d.day, d]));
  const bars = weekDays.map((day) => {
    const d = byDay.get(day);
    return { day, minutes: d?.minutes ?? 0, studied: !!d && d.lessons + d.reviews > 0 };
  });
  const inWeek = weekDays.flatMap((day) => byDay.get(day) ?? []);
  const answered = i.sessions.reduce((n, s) => n + s.total, 0);
  const correct = i.sessions.reduce((n, s) => n + s.correct, 0);

  return {
    weekStart: i.weekStart,
    weekEnd: weekDays[6]!,
    activeDays: bars.filter((b) => b.studied).length,
    minutes: Math.round(inWeek.reduce((n, d) => n + d.minutes, 0)),
    bars,
    lessons: inWeek.reduce((n, d) => n + d.lessons, 0),
    points: inWeek.reduce((n, d) => n + d.points, 0),
    accuracyPercent: answered > 0 ? Math.round((correct / answered) * 100) : null,
    masteredCodes: i.items.filter((x) => x.box >= i.boxCount).map((x) => x.code),
    attentionCodes: i.items
      .filter((x) => x.lapses > 0)
      .sort((a, b) => b.lapses - a.lapses || a.code.localeCompare(b.code))
      .slice(0, i.attentionCount)
      .map((x) => x.code),
    hasActivity: bars.some((b) => b.studied),
  };
}
