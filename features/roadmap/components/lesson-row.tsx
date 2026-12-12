import { Icon } from '@/components/ui/icon';
import Link from 'next/link';
import { vi } from '@/lib/copy/vi';
import { ROUTES } from '@/lib/routes';
import type { LessonView } from '@/lib/roadmap/roadmap-view';
import { cn } from '@/lib/utils/cn';

const copy = vi.roadmap;

function present(l: LessonView) {
  switch (l.status) {
    case 'done':
      return {
        icon: 'check' as const,
        circle: 'bg-success-bg text-success',
        badgeClass: 'bg-success-bg text-success',
        badge: copy.badge.done,
        meta: copy.lessonMeta(l.entry.minutes),
      };
    case 'current':
      return {
        icon: 'play' as const,
        circle: 'bg-lesson-current text-inverse-foreground',
        badgeClass: 'bg-badge-brand-bg text-badge-brand-text',
        badge: copy.badge.current(l.percent ?? 0),
        meta: copy.lessonMeta(l.entry.minutes),
      };
    case 'available':
      return {
        icon: 'play' as const,
        circle: 'bg-lesson-available text-button-primary-text',
        badgeClass: 'bg-badge-brand-bg text-badge-brand-text',
        badge: copy.badge.available,
        meta: copy.lessonMeta(l.entry.minutes),
      };
    case 'soon':
      return {
        icon: 'lock' as const,
        circle: 'bg-subtle text-muted-foreground',
        badgeClass: 'bg-subtle text-muted-foreground',
        badge: copy.badge.soon,
        meta: copy.soonMeta,
      };
    case 'locked':
      return {
        icon: 'lock' as const,
        circle: 'bg-subtle text-muted-foreground',
        badgeClass: 'bg-subtle text-muted-foreground',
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
        <Icon name={p.icon} size={16} />
      </span>
      <span className="min-w-0 flex-1">
        <span lang="ja" className="font-jp block text-[15px] font-semibold text-balance">
          {lesson.entry.title}
        </span>
        <span className="text-muted-foreground block text-[11px]">{p.meta}</span>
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
  const cls = 'border-border flex min-h-11 items-center gap-3 border-t px-3.5 py-3';
  return open ? (
    <Link
      href={ROUTES.lesson(lesson.entry.code)}
      className={cn(
        cls,
        'focus-visible:outline-focus focus-visible:outline-2 focus-visible:outline-offset-[-2px]',
      )}
    >
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  );
}
