'use client';
import { LoadError } from '@/components/feedback/load-error';
import { Skeleton } from '@/components/feedback/skeleton';
import { ProgressBar } from '@/components/ui/progress-bar';
import { vi } from '@/lib/copy/vi';
import { useRoadmapView } from '@/lib/roadmap/use-roadmap-view';
import { useSessionStore } from '@/stores/session.store';
import { ActivePhase, CollapsedPhase } from './phase-card';

const copy = vi.roadmap;

export function RoadmapScreen() {
  const session = useSessionStore();
  if (session.status !== 'ready') return null; // <SessionGate> guarantees a ready session
  return <RoadmapContent uid={session.uid} />;
}

function RoadmapContent({ uid }: { uid: string }) {
  const { state, retry } = useRoadmapView(uid);

  if (state.status === 'loading') {
    return (
      <main
        aria-busy="true"
        className="max-w-reading flex w-full flex-col gap-4 p-4 sm:gap-5 sm:p-6 lg:gap-6 lg:p-8"
      >
        <Skeleton className="h-7 w-2/5" />
        <Skeleton className="h-2 w-full" />
        <Skeleton className="h-64 w-full rounded-xl" />
        <Skeleton className="h-16 w-full rounded-xl" />
      </main>
    );
  }
  if (state.status === 'error')
    return <LoadError title={copy.loadFail} error={state.error} onRetry={retry} />;

  const { phases, overallPercent } = state.data;
  const activeNumber = phases.find((p) => p.status === 'active')?.phase.number ?? phases.length;

  return (
    <main className="max-w-reading flex w-full flex-col gap-4 p-4 sm:gap-5 sm:p-6 lg:gap-6 lg:p-8">
      <header>
        <h1 className="text-h1 m-0">{copy.title}</h1>
        <div className="mt-2 flex items-center gap-3">
          <ProgressBar
            value={overallPercent}
            label={copy.progressAria}
            minVisible
            className="flex-1"
          />
          <span className="text-muted-foreground text-caption">
            {copy.progressLabel(activeNumber, phases.length)}
          </span>
        </div>
      </header>
      {phases.map((p) =>
        p.status === 'active' ? (
          <ActivePhase key={p.phase.code} view={p} />
        ) : (
          <CollapsedPhase key={p.phase.code} view={p} />
        ),
      )}
    </main>
  );
}
