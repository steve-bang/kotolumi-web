'use client';
import { useState } from 'react';
import type { CharIndex } from '@/lib/content/schema';
import { vi } from '@/lib/copy/vi';
import {
  filterQueue,
  type QueueEntry,
  type QueueFilter,
  type QueueTag,
  type ReviewStats,
} from '@/lib/srs/summary';
import { cn } from '@/lib/utils/cn';

const copy = vi.review;
const TAG_STYLE: Record<QueueTag, string> = {
  due: 'bg-brand-soft text-brand-deep',
  overdue: 'bg-[#f7f1e5] text-[#7a5a1e]',
  hard: 'bg-[#f8ecec] text-danger-tag',
};
const PAGE = 6;

export function ReviewStatCards({ stats }: { stats: ReviewStats }) {
  const cards = [
    { n: stats.due, l: copy.stats.due, bg: 'bg-brand-soft' },
    { n: stats.overdue, l: copy.stats.overdue, bg: 'bg-[#f7f1e5]' },
    { n: stats.hard, l: copy.stats.hard, bg: 'bg-danger-bg' },
    { n: stats.mastered, l: copy.stats.mastered, bg: 'bg-white' },
  ];
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-4">
      {cards.map((c) => (
        <div key={c.l} className={cn('border-line rounded-2xl border px-[18px] py-4', c.bg)}>
          <div className="text-[28px] leading-[1.1] font-semibold">{c.n}</div>
          <div className="text-ink-muted mt-1 text-[13px]">{c.l}</div>
        </div>
      ))}
    </div>
  );
}

interface QueueProps {
  queue: QueueEntry[];
  chars: CharIndex['chars'];
}

/** Due items with the "all / overdue / hard" filter. */
export function ReviewQueue({ queue, chars }: QueueProps) {
  const [filter, setFilter] = useState<QueueFilter>('all');
  const shown = filterQueue(queue, filter);
  const count = (f: QueueFilter) => filterQueue(queue, f).length;
  const chips: { f: QueueFilter; label: string }[] = [
    { f: 'all', label: `${copy.filter.all} ${count('all')}` },
    { f: 'overdue', label: `${copy.filter.overdue} ${count('overdue')}` },
    { f: 'hard', label: `${copy.filter.hard} ${count('hard')}` },
  ];

  return (
    <section
      aria-label={copy.queueAria}
      className="border-line min-w-0 flex-1 basis-[360px] rounded-[20px] border bg-white px-6 py-5"
    >
      <div role="group" className="mb-2 flex flex-wrap gap-2">
        {chips.map(({ f, label }) => (
          <button
            key={f}
            type="button"
            aria-pressed={filter === f}
            onClick={() => setFilter(f)}
            className={cn(
              'focus-visible:outline-brand inline-flex h-9 items-center rounded-full px-3.5 text-[13px] focus-visible:outline-2',
              filter === f
                ? 'bg-brand-tint text-brand-deep font-semibold'
                : 'border-line text-ink-muted border',
            )}
          >
            {label}
          </button>
        ))}
      </div>
      <ul aria-label={copy.queueListAria} className="m-0 list-none p-0">
        {shown.slice(0, PAGE).map(({ item, tag, overdueDays }) => {
          const info = chars[item.code];
          if (!info) return null;
          return (
            <li key={item.code} className="border-line flex items-center gap-3.5 border-t py-3">
              <div
                lang="ja"
                className="bg-canvas font-jp flex size-11 flex-none items-center justify-center rounded-xl text-[22px]"
              >
                {info.ch}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-medium">
                  {copy.itemName(info.ch, info.romaji, info.kind === 'word')}
                </div>
                <div className="text-ink-muted text-xs">{info.group}</div>
              </div>
              <span
                className={cn(
                  'rounded-full px-2.5 py-[3px] text-xs font-semibold whitespace-nowrap',
                  TAG_STYLE[tag],
                )}
              >
                {tag === 'overdue' ? copy.tag.overdue(overdueDays) : copy.tag[tag]}
              </span>
            </li>
          );
        })}
      </ul>
      <div className="text-ink-muted border-line border-t pt-3 text-xs">
        {copy.showing(Math.min(PAGE, shown.length), shown.length)}
      </div>
    </section>
  );
}
