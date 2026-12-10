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

/** "vừa xong", "2 phút trước", "3 giờ trước", "5 ngày trước". */
export function formatAgo(at: Date, now: Date): string {
  const ago = vi.account.ago;
  const minutes = Math.floor(Math.max(0, now.getTime() - at.getTime()) / 60_000);
  if (minutes < 1) return ago.now;
  if (minutes < 60) return ago.minutes(minutes);
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return ago.hours(hours);
  return ago.days(Math.floor(hours / 24));
}

/** 18 KB, 1.2 MB: a rough file size for the backup confirmation. */
export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}
