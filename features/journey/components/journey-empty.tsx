'use client';
import { SettingsLink } from '@/components/layout/settings-link';
import { Icon } from '@/components/ui/icon';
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
    <main className="max-w-form mx-auto flex min-h-[calc(100dvh-72px)] w-full flex-col gap-3 px-4 pt-5 pb-4 md:min-h-dvh">
      <SettingsLink className="self-end" />
      <div className="flex-1" />
      <div className="animate-fade-slide-up flex flex-col items-center gap-3 text-center">
        <div className="bg-brand-subtle text-brand-foreground animate-fade-in flex size-20 items-center justify-center rounded-full">
          <Icon name="progress" size={32} />
        </div>
        <h1 className="text-h1 m-0">{copy.emptyTitle}</h1>
        <p className="text-muted-foreground text-body-sm m-0 max-w-[310px]">{copy.emptyBody}</p>
      </div>
      <div className="flex-1" />
      <Link href={href} className={buttonClass({ size: 'lg' })}>
        {copy.emptyCta}
      </Link>
    </main>
  );
}
