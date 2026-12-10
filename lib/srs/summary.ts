import { diffDays, toLocalDate } from '@/lib/time/local-date';
import type { ItemState } from './types';

export type QueueTag = 'due' | 'overdue' | 'hard';
export type QueueFilter = 'all' | 'overdue' | 'hard';

export interface QueueEntry {
  item: ItemState;
  tag: QueueTag;
  /** Whole days past its due day, 0 when due today. */
  overdueDays: number;
}

export interface ReviewOptions {
  now: Date;
  timeZone: string;
  /** Lapses from which an item counts as hard. */
  hardLapses: number;
  /** Number of Leitner boxes; an item in the last box counts as mastered. */
  boxCount: number;
}

export interface ReviewStats {
  due: number;
  overdue: number;
  hard: number;
  mastered: number;
  total: number;
}

const isDue = (i: ItemState, now: Date) => i.dueAt.getTime() <= now.getTime();

/** Due items, oldest first, each with the tag the queue shows. Hard wins over overdue. */
export function buildQueue(items: readonly ItemState[], o: ReviewOptions): QueueEntry[] {
  const today = toLocalDate(o.now, o.timeZone);
  return items
    .filter((i) => isDue(i, o.now))
    .sort((a, b) => a.dueAt.getTime() - b.dueAt.getTime())
    .map((item) => {
      const overdueDays = Math.max(0, diffDays(toLocalDate(item.dueAt, o.timeZone), today));
      const tag: QueueTag =
        item.lapses >= o.hardLapses ? 'hard' : overdueDays > 0 ? 'overdue' : 'due';
      return { item, tag, overdueDays };
    });
}

export function filterQueue(queue: readonly QueueEntry[], filter: QueueFilter): QueueEntry[] {
  return filter === 'all' ? [...queue] : queue.filter((e) => e.tag === filter);
}

export function summarize(items: readonly ItemState[], o: ReviewOptions): ReviewStats {
  const queue = buildQueue(items, o);
  return {
    due: queue.length,
    overdue: queue.filter((e) => e.overdueDays > 0).length,
    hard: queue.filter((e) => e.tag === 'hard').length,
    mastered: items.filter((i) => i.box >= o.boxCount).length,
    total: items.length,
  };
}

/** When the next item becomes due, or null when nothing is scheduled in the future. */
export function nextDueAt(items: readonly ItemState[], now: Date): Date | null {
  const future = items.filter((i) => !isDue(i, now)).map((i) => i.dueAt.getTime());
  return future.length === 0 ? null : new Date(Math.min(...future));
}
