'use client';
import Link from 'next/link';
import { buttonClass } from '@/components/ui/button';
import { vi } from '@/lib/copy/vi';
import { ROUTES } from '@/lib/routes';
import { useSessionStore } from '@/stores/session.store';
import { useRoadmapView } from '@/lib/roadmap/use-roadmap-view';

const copy = vi.journey;

/** Nothing learned yet: point at the first lesson instead of showing a wall of zeros. */
export function JourneyEmpty() {
  const session = useSessionStore();
  const uid = session.status === 'ready' ? session.uid : '';
  const roadmap = useRoadmapView(uid);
  const href =
    roadmap.state.status === 'ready' && roadmap.state.data.next
      ? ROUTES.lesson(roadmap.state.data.next.entry.code)
      : ROUTES.roadmap;

  return (
    <main className="mx-auto flex min-h-[calc(100dvh-72px)] w-full max-w-[480px] flex-col gap-3 px-4 pt-5 pb-4 md:min-h-dvh">
      <div className="flex-1" />
      <div className="flex flex-col items-center gap-3 text-center">
        <div className="bg-brand-tint text-brand-deep flex size-20 items-center justify-center rounded-full">
          <svg
            width="36"
            height="36"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M4 22V4M4 4h13l-2 4 2 4H4" />
          </svg>
        </div>
        <h1 className="m-0 text-[22px] font-semibold">{copy.emptyTitle}</h1>
        <p className="text-ink-muted m-0 max-w-[310px] text-sm leading-relaxed">{copy.emptyBody}</p>
      </div>
      <div className="flex-1" />
      <Link href={href} className={buttonClass({ size: 'lg' })}>
        {copy.emptyCta}
      </Link>
    </main>
  );
}
