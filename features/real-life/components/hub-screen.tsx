'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { LoadError } from '@/components/feedback/load-error';
import { Skeleton } from '@/components/feedback/skeleton';
import { Icon } from '@/components/ui/icon';
import { CONFIG } from '@/lib/config/keys';
import { useConfig } from '@/lib/config/use-config';
import { vi } from '@/lib/copy/vi';
import { buildHub, type HubGroup } from '@/lib/real-life/model';
import { ROUTES } from '@/lib/routes';
import { cn } from '@/lib/utils/cn';
import { useSessionStore } from '@/stores/session.store';
import { useRealLifeHub } from '../use-real-life-data';

const copy = vi.realLife;

const TILE: Record<HubGroup['tone'], string> = {
  brand: 'bg-brand-subtle',
  gold: 'bg-achievement-bg',
  rose: 'bg-error-bg',
};

/** Must be rendered inside <SessionGate>. */
export function HubScreen() {
  const enabled = useConfig(CONFIG.featureRealLife);
  const router = useRouter();
  useEffect(() => {
    if (!enabled) router.replace(ROUTES.home);
  }, [enabled, router]);
  const session = useSessionStore();
  if (!enabled || session.status !== 'ready') return <HubSkeleton />;
  return <HubContent uid={session.uid} />;
}

function Page({ children }: { children: React.ReactNode }) {
  return (
    <main className="max-w-reading mx-auto flex w-full flex-col gap-4 px-4 pt-3 pb-4 sm:px-6 md:pt-10">
      <header>
        <h1 className="text-h1 m-0">{copy.title}</h1>
        <p className="text-muted-foreground text-body-sm mt-2 mb-0">{copy.body}</p>
      </header>
      {children}
    </main>
  );
}

function HubSkeleton() {
  return (
    <Page>
      <div aria-busy="true" className="flex flex-col gap-3">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-[86px] w-full rounded-xl" />
        ))}
      </div>
    </Page>
  );
}

function HubContent({ uid }: { uid: string }) {
  const unlockAll = useConfig(CONFIG.realLifeUnlockAll);
  const { state, retry } = useRealLifeHub(uid);
  if (state.status === 'loading') return <HubSkeleton />;
  if (state.status === 'error')
    return (
      <Page>
        <LoadError title={copy.loadFail} error={state.error} onRetry={retry} />
      </Page>
    );
  const hub = buildHub({ ...state.data, unlockAll });
  return (
    <Page>
      <ul className="m-0 flex list-none flex-col gap-3 p-0">
        {hub.groups.map((g) => (
          <li key={g.code}>
            <GroupCard group={g} />
          </li>
        ))}
      </ul>
      <section
        aria-label={copy.metAria}
        className="bg-card-selected-bg text-body-sm rounded-xl px-4 py-3"
      >
        {hub.wordsMet > 0 ? (
          <>
            <strong>{copy.metBefore(hub.wordsMet)}</strong> {copy.metAfter}
          </>
        ) : (
          copy.metNone
        )}
      </section>
    </Page>
  );
}

function GroupCard({ group }: { group: HubGroup }) {
  const lockedUntil = group.lockedUntilPhase;
  const body = (
    <>
      <span
        lang="ja"
        aria-hidden="true"
        className={cn(
          'font-jp text-brand-foreground text-h3 flex size-14 flex-none items-center justify-center rounded-xl font-bold',
          TILE[group.tone],
        )}
      >
        {group.glyph}
      </span>
      <span className="min-w-0 flex-1">
        <span className="text-body block font-semibold">{group.title}</span>
        <span className="text-muted-foreground text-body-sm mt-0.5 block">{group.blurb}</span>
        <span className="bg-progress-track mt-2 block h-1.5 overflow-hidden rounded-full">
          <span
            className="bg-progress block h-full"
            style={{ width: `${(group.done / group.total) * 100}%` }}
          />
        </span>
      </span>
      <span className="text-muted-foreground text-caption flex-none text-right whitespace-nowrap">
        {lockedUntil !== null
          ? copy.lockedUntil(lockedUntil)
          : copy.progress(group.done, group.total)}
      </span>
      {lockedUntil !== null && <Icon name="lock" size={16} className="text-muted-foreground" />}
    </>
  );
  const card = 'border-border flex items-center gap-4 rounded-xl border bg-surface p-4';
  if (lockedUntil !== null) {
    return (
      <div
        role="group"
        aria-disabled="true"
        aria-label={copy.lockedAria(group.title, lockedUntil)}
        className={cn(card, 'opacity-60')}
      >
        {body}
      </div>
    );
  }
  return (
    <Link
      href={ROUTES.realLifeSituation(group.code, group.nextSituation)}
      className={cn(card, 'text-foreground focus-visible:outline-focus focus-visible:outline-2')}
    >
      {body}
    </Link>
  );
}
