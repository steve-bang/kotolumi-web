import Link from 'next/link';
import { vi } from '@/lib/copy/vi';
import { ROUTES } from '@/lib/routes';
import type { LessonView } from '@/lib/roadmap/roadmap-view';
import { cn } from '@/lib/utils/cn';

const PLAY = 'M8 5v14l11-7z';
const LOCK = 'M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5z';
const CHECK = 'M5 12l5 5 9-10';

const copy = vi.roadmap;

function present(l: LessonView) {
  switch (l.status) {
    case 'done':
      return {
        d: CHECK,
        circle: 'bg-brand-tint text-brand-deep',
        badgeClass: 'bg-brand-tint text-brand-deep',
        badge: copy.badge.done,
        meta: copy.lessonMeta(l.entry.minutes),
      };
    case 'current':
      return {
        d: PLAY,
        circle: 'bg-brand text-white',
        badgeClass: 'bg-brand-tint text-brand-deep',
        badge: copy.badge.current(l.percent ?? 0),
        meta: copy.lessonMeta(l.entry.minutes),
      };
    case 'available':
      return {
        d: PLAY,
        circle: 'bg-brand text-white',
        badgeClass: 'bg-brand-tint text-brand-deep',
        badge: copy.badge.available,
        meta: copy.lessonMeta(l.entry.minutes),
      };
    case 'soon':
      return {
        d: LOCK,
        circle: 'bg-[#f2f1eb] text-ink-muted',
        badgeClass: 'bg-[#f2f1eb] text-ink-muted',
        badge: copy.badge.soon,
        meta: copy.soonMeta,
      };
    case 'locked':
      return {
        d: LOCK,
        circle: 'bg-[#f2f1eb] text-ink-muted',
        badgeClass: 'bg-[#f2f1eb] text-ink-muted',
        badge: copy.badge.locked,
        meta: copy.needPrev(l.pendingBefore),
      };
  }
}

/** A lesson in a unit. Opens the lesson only when it is unlocked and has content. */
export function LessonRow({ lesson }: { lesson: LessonView }) {
  const p = present(lesson);
  const open = lesson.hasContent && lesson.status !== 'locked';
  const body = (
    <>
      <span
        className={cn('flex size-7 flex-none items-center justify-center rounded-full', p.circle)}
      >
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d={p.d} />
        </svg>
      </span>
      <span className="min-w-0 flex-1">
        <span lang="ja" className="font-jp block text-[15px] font-semibold text-balance">
          {lesson.entry.title}
        </span>
        <span className="text-ink-muted block text-[11px]">{p.meta}</span>
      </span>
      <span
        className={cn(
          'rounded-full px-2 py-[3px] text-[11px] font-semibold whitespace-nowrap',
          p.badgeClass,
        )}
      >
        {p.badge}
      </span>
    </>
  );
  const cls = 'border-line flex min-h-11 items-center gap-3 border-t px-3.5 py-3';
  return open ? (
    <Link
      href={ROUTES.lesson(lesson.entry.code)}
      className={cn(
        cls,
        'focus-visible:outline-brand focus-visible:outline-2 focus-visible:outline-offset-[-2px]',
      )}
    >
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  );
}
