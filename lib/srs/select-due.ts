import type { ItemState } from './types';

export function selectDue(items: readonly ItemState[], now: Date, limit: number): ItemState[] {
  return items
    .filter((i) => i.dueAt.getTime() <= now.getTime())
    .sort((a, b) => a.dueAt.getTime() - b.dueAt.getTime())
    .slice(0, limit);
}
