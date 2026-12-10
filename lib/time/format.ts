import { vi } from '@/lib/copy/vi';

/** Rough, human wait until `target`: "vài phút", "4 giờ", "2 ngày". Rounds up. */
export function formatWait(now: Date, target: Date): string {
  const ms = Math.max(0, target.getTime() - now.getTime());
  const hours = ms / 3_600_000;
  if (hours < 1) return vi.time.fewMinutes;
  if (hours < 24) return vi.time.hours(Math.ceil(hours));
  return vi.time.days(Math.ceil(hours / 24));
}

/** m:ss for a duration in seconds, e.g. 222 → "3:42". */
export function formatClock(totalSeconds: number): string {
  const s = Math.max(0, Math.round(totalSeconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
