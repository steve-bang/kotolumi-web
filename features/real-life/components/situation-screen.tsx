'use client';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Skeleton } from '@/components/feedback/skeleton';
import { LoadError } from '@/components/feedback/load-error';
import { ButtonLink } from '@/components/ui/button';
import { CONFIG } from '@/lib/config/keys';
import { getConfig } from '@/lib/config/config-store';
import { useConfig } from '@/lib/config/use-config';
import { vi } from '@/lib/copy/vi';
import type { RealLifeGroup, RealLifeSituation } from '@/lib/content/schema';
import { finishSituation, queueLearnedItems, syncInBackground } from '@/lib/repo';
import { buildHub, nextAfter, situationWords } from '@/lib/real-life/model';
import { ROUTES } from '@/lib/routes';
import { useSessionStore } from '@/stores/session.store';
import { useRealLifeGroup, type RealLifeData } from '../use-real-life-data';
import { FocusPage, SituationHeader } from './focus-page';
import { PickView } from './pick-view';
import { StationResult, WordResult } from './result-views';
import { SignView } from './sign-view';

const copy = vi.realLife;

/** Must be rendered inside <SessionGate>. */
export function SituationScreen({ group, situation }: { group: string; situation: string }) {
  const enabled = useConfig(CONFIG.featureRealLife);
  const router = useRouter();
  useEffect(() => {
    if (!enabled) router.replace(ROUTES.home);
  }, [enabled, router]);
  const session = useSessionStore();
  if (!enabled || session.status !== 'ready') return <Loading />;
  return (
    <Loader key={`${group}/${situation}`} uid={session.uid} group={group} situation={situation} />
  );
}

function Loading() {
  return (
    <FocusPage>
      <div aria-busy="true" className="flex flex-col gap-3.5 pt-2">
        <Skeleton className="h-8 w-1/2" />
        <Skeleton className="h-6 w-4/5" />
        <Skeleton className="h-28 w-full rounded-2xl" />
        <Skeleton className="h-16 w-full rounded-2xl" />
      </div>
    </FocusPage>
  );
}

function Missing() {
  return (
    <FocusPage>
      <div className="flex-1" />
      <p role="alert" className="m-0 text-center text-lg font-semibold">
        {copy.situation.notFound}
      </p>
      <ButtonLink size="lg" href={ROUTES.realLife}>
        {copy.situation.backToHub}
      </ButtonLink>
      <div className="flex-1" />
    </FocusPage>
  );
}

function Loader({ uid, group, situation }: { uid: string; group: string; situation: string }) {
  const unlockAll = useConfig(CONFIG.realLifeUnlockAll);
  const { state, retry } = useRealLifeGroup(uid, group);
  if (state.status === 'loading') return <Loading />;
  if (state.status === 'error') {
    return state.error.code === 'NOT_FOUND' ? (
      <Missing />
    ) : (
      <FocusPage>
        <LoadError title={copy.loadFail} error={state.error} onRetry={retry} />
      </FocusPage>
    );
  }
  const g = state.data.groups[0]!;
  const s = g.situations.find((x) => x.code === situation);
  // A closed group cannot be reached by typing the address either.
  if (!s || buildHub(hubInput(state.data, unlockAll)).groups[0]!.lockedUntilPhase !== null)
    return <Missing />;
  return <Player uid={uid} group={g} situation={s} />;
}

const hubInput = (d: RealLifeData, unlockAll: boolean) => ({
  groups: d.groups,
  finished: d.finished,
  roadmap: d.roadmap,
  completedLessons: d.completedLessons,
  unlockAll,
});

function Player({
  uid,
  group,
  situation,
}: {
  uid: string;
  group: RealLifeGroup;
  situation: RealLifeSituation;
}) {
  const router = useRouter();
  const words = useMemo(() => new Map(group.words.map((w) => [w.code, w])), [group]);
  const [solved, setSolved] = useState(false);
  const saved = useRef(false);

  const index = group.situations.indexOf(situation);
  const next = nextAfter(group, situation.code);
  const nextHref = next ? ROUTES.realLifeSituation(group.code, next.code) : ROUTES.realLife;
  const nextLabel = next ? copy.result.next : copy.situation.finishGroup(group.title);

  /** Records the situation and puts its words in the review queue (once, never awaited). */
  const finish = () => {
    if (saved.current) return;
    saved.current = true;
    const now = new Date();
    queueLearnedItems(
      uid,
      situationWords(situation),
      now,
      getConfig(CONFIG.reviewFirstIntervalHours),
    );
    syncInBackground(finishSituation(uid, situation.code));
  };

  const word = (code: string) => words.get(code)!;

  if (solved && situation.kind === 'menu') {
    return (
      <WordResult
        answer={word(situation.answer)}
        words={situation.rows.map((r) => word(r.word))}
        nextHref={nextHref}
        nextLabel={nextLabel}
      />
    );
  }
  if (solved && situation.kind === 'station') {
    const answerFirst = [
      situation.answer,
      ...situation.options.filter((o) => o !== situation.answer),
    ];
    return (
      <StationResult
        answer={word(situation.answer)}
        stations={answerFirst.map(word)}
        nextHref={nextHref}
        nextLabel={nextLabel}
      />
    );
  }

  return (
    <FocusPage>
      <SituationHeader
        title={group.title}
        subtitle={copy.situation.progress(index + 1, group.situations.length, situation.place)}
      />
      {situation.kind === 'sign' ? (
        <SignView
          situation={situation}
          words={words}
          continueLabel={next ? copy.situation.continue : nextLabel}
          onContinue={() => {
            finish();
            router.push(nextHref);
          }}
        />
      ) : (
        <PickView
          situation={situation}
          words={words}
          onCorrect={() => {
            finish();
            setSolved(true);
          }}
        />
      )}
    </FocusPage>
  );
}
