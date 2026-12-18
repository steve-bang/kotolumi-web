import type { DayRecord } from '@/lib/repo/days.repo';
import { computeStreak } from '@/lib/streak/compute';
import type { ItemState } from '@/lib/srs/types';
import { evaluateAchievements, type AchievementStatus } from './achievements';
import { levelFor } from './levels';

export interface JourneyInput {
  days: readonly DayRecord[];
  items: readonly ItemState[];
  /** Lessons the learner has completed. */
  lessonsDone: number;
  /** Lessons planned for the Hiragana phase. */
  phase1Lessons: number;
  /** `yyyy-MM-dd` in the learner's time zone. */
  today: string;
  now: Date;
  config: {
    levelBase: number;
    levelStep: number;
    hiraganaTotal: number;
    boxCount: number;
    freezePerWeek: number;
  };
}

export interface MasteryBar {
  mastered: number;
  learning: number;
  review: number;
  /** Characters learned so far. */
  learned: number;
  /** Segment widths in percent of the whole set. */
  percent: { mastered: number; learning: number; review: number };
}

export interface CalendarCell {
  day: number;
  studied: boolean;
  today: boolean;
  future: boolean;
}

export interface JourneyModel {
  points: number;
  level: number;
  toNextLevel: number;
  /** What the current level costs, and the points already earned inside it. */
  levelSpan: number;
  levelInto: number;
  studyDays: number;
  /** True until the first lesson is finished. */
  isEmpty: boolean;
  overview: { lessons: number; hiragana: number; minutes: number };
  kana: MasteryBar;
  achievements: AchievementStatus[];
  streak: { current: number; longest: number };
  month: { year: number; month: number; leadingBlanks: number; cells: CalendarCell[] };
}

const isHira = (code: string) => code.startsWith('hira.');
const sum = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);

export function buildJourney(i: JourneyInput): JourneyModel {
  const active = i.days.filter((d) => d.lessons + d.reviews > 0).map((d) => d.day);
  const points = sum(i.days.map((d) => d.points));
  const { level, toNext, span, into } = levelFor(points, {
    base: i.config.levelBase,
    step: i.config.levelStep,
  });
  const streak = computeStreak(active, i.today, i.config.freezePerWeek);

  const hira = i.items.filter((x) => isHira(x.code));
  const mastered = hira.filter((x) => x.box >= i.config.boxCount).length;
  const review = hira.filter((x) => x.box < i.config.boxCount && x.dueAt <= i.now).length;
  const learning = hira.length - mastered - review;
  const whole = Math.max(i.config.hiraganaTotal, hira.length, 1);
  const pct = (n: number) => (n / whole) * 100;

  const [year, month] = i.today.split('-').map(Number) as [number, number];
  const activeSet = new Set(active);
  const length = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const todayNum = Number(i.today.slice(8, 10));
  const firstWeekday = new Date(Date.UTC(year, month - 1, 1)).getUTCDay(); // 0 = Sunday

  return {
    points,
    level,
    toNextLevel: toNext,
    levelSpan: span,
    levelInto: into,
    studyDays: active.length,
    isEmpty: i.lessonsDone === 0,
    overview: {
      lessons: i.lessonsDone,
      hiragana: hira.length,
      minutes: Math.round(sum(i.days.map((d) => d.minutes))),
    },
    kana: {
      mastered,
      learning,
      review,
      learned: hira.length,
      percent: { mastered: pct(mastered), learning: pct(learning), review: pct(review) },
    },
    achievements: evaluateAchievements(
      {
        lessons: i.lessonsDone,
        points,
        streak: streak.longest,
        hiraMastered: mastered,
        phase1Lessons: i.lessonsDone,
      },
      { hiragana: i.config.hiraganaTotal, phase1Lessons: i.phase1Lessons },
    ),
    streak: { current: streak.current, longest: streak.longest },
    month: {
      year,
      month,
      leadingBlanks: (firstWeekday + 6) % 7, // weeks start on Monday
      cells: Array.from({ length }, (_, k) => {
        const day = k + 1;
        const key = `${i.today.slice(0, 8)}${String(day).padStart(2, '0')}`;
        return {
          day,
          studied: activeSet.has(key),
          today: day === todayNum,
          future: day > todayNum,
        };
      }),
    },
  };
}
