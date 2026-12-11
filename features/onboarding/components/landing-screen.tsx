'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useSyncExternalStore } from 'react';
import { ButtonLink, buttonClass } from '@/components/ui/button';
import { vi } from '@/lib/copy/vi';
import { ROUTES } from '@/lib/routes';
import { hasOnboardedHere } from '@/lib/repo';
import { useRoadmapContent } from '@/lib/roadmap/use-roadmap-view';
import { cn } from '@/lib/utils/cn';
import { useOnboardingStore } from '../onboarding.store';

const copy = vi.landing;

/** "Already have an account?": quiet text link (header on desktop, under the buttons on mobile). */
const loginLink =
  'text-ink-muted focus-visible:outline-brand inline-flex h-11 items-center text-sm underline focus-visible:outline-2';

function Check() {
  return (
    <span className="bg-brand-tint flex size-[22px] flex-none items-center justify-center rounded-full">
      <svg
        width="13"
        height="13"
        viewBox="0 0 24 24"
        fill="none"
        stroke="#2f4a39"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M5 12l5 5 9-10" />
      </svg>
    </span>
  );
}

function Perks() {
  return (
    <ul className="m-0 flex list-none flex-col gap-2 p-0">
      {copy.perks.map((p) => (
        <li key={p} className="flex items-center gap-2.5 text-[15px] font-medium">
          <Check />
          {p}
        </li>
      ))}
    </ul>
  );
}

function Hero() {
  return (
    <div
      aria-hidden="true"
      className="bg-brand-soft relative h-[184px] overflow-hidden rounded-[28px]"
    >
      <Image
        src="/brand/mark.png"
        alt=""
        width={128}
        height={128}
        className="border-line absolute top-1/2 left-1/2 size-32 -translate-x-1/2 -translate-y-1/2 rounded-[32px] border bg-white object-contain p-6"
        priority
      />
      <div
        lang="ja"
        className="font-jp text-ink-muted bg-danger-bg absolute top-[22px] right-7 flex size-14 items-center justify-center rounded-2xl text-[32px]"
      >
        ア
      </div>
      <div
        lang="ja"
        className="font-jp text-gold-ink bg-gold-bg absolute bottom-[22px] left-7 flex size-14 items-center justify-center rounded-2xl text-[32px]"
      >
        日
      </div>
    </div>
  );
}

/** "Lộ trình của bạn" card shown beside the pitch on wide screens. */
function RoadmapPreview() {
  const { state } = useRoadmapContent();
  if (state.status !== 'ready') return null;
  const phases = state.data.phases;
  return (
    <section aria-label={copy.roadmapTitle} className="border-line rounded-3xl border bg-white p-6">
      <h2 className="m-0 text-lg font-semibold">{copy.roadmapTitle}</h2>
      <p className="text-ink-muted mt-1 mb-4 text-[13px]">{copy.roadmapSub(phases.length)}</p>
      <ol className="m-0 flex list-none flex-col gap-2 p-0">
        {phases.map((p, i) => (
          <li
            key={p.code}
            className={cn(
              'flex items-center gap-3 rounded-xl px-3 py-2.5',
              i === 0 ? 'bg-brand-soft' : 'bg-canvas',
            )}
          >
            <span
              className={cn(
                'flex size-8 flex-none items-center justify-center rounded-full text-xs font-semibold',
                i === 0 ? 'bg-brand text-white' : 'bg-line text-ink-muted',
              )}
            >
              {vi.roadmap.phaseNumber(p.number)}
            </span>
            <span className="min-w-0 flex-1 text-sm font-semibold">{p.title}</span>
            <span
              className={cn(
                'rounded-full px-2 py-0.5 text-[11px] font-semibold',
                i === 0 ? 'bg-gold-bg text-gold-ink' : 'bg-line text-ink-muted',
              )}
            >
              {i === 0 ? copy.startHere : copy.opensLater}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}

const noSubscribe = () => () => {};

export function LandingScreen() {
  const setLevel = useOnboardingStore((s) => s.setLevel);
  // The page never signs anyone in, so "has learned here before" comes from this device only.
  const returning = useSyncExternalStore(noSubscribe, hasOnboardedHere, () => false);
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[1184px] flex-col px-5 lg:px-10">
      <header className="flex items-center justify-between gap-2.5 pt-3 lg:py-6">
        <div className="flex items-center gap-2.5">
          <Image
            src="/brand/mark.png"
            alt=""
            width={36}
            height={29}
            className="size-9 object-contain"
          />
          <span className="text-base font-semibold">{vi.onboarding.appName}</span>
        </div>
        <Link href={ROUTES.login} className={cn(loginLink, 'hidden font-medium lg:inline-flex')}>
          {copy.haveAccount}
        </Link>
      </header>

      <div className="flex flex-1 flex-col lg:grid lg:grid-cols-2 lg:items-center lg:gap-16">
        <main className="flex flex-1 flex-col gap-4 pt-4 pb-2 lg:flex-none lg:gap-6">
          <div className="lg:hidden">
            <Hero />
          </div>
          <span className="bg-brand-tint text-brand-deep hidden w-fit rounded-full px-3 py-1.5 text-[13px] font-semibold lg:block">
            {copy.badge}
          </span>
          <div>
            <h1 className="m-0 text-[30px] leading-tight font-bold tracking-[-0.01em] lg:hidden">
              {copy.title}
            </h1>
            <h1 className="m-0 hidden text-5xl leading-[1.15] font-bold tracking-[-0.02em] lg:block">
              {copy.titleDesktop}
            </h1>
            <p className="text-ink-muted mt-2 mb-0 text-[15px] leading-normal lg:text-lg">
              {copy.sub}
            </p>
          </div>
          <Perks />
          <div className="hidden gap-3 lg:flex">
            {returning ? (
              <ButtonLink
                href={ROUTES.home}
                className="h-[54px] min-w-[200px] rounded-xl text-base"
              >
                {copy.continueLearning}
              </ButtonLink>
            ) : (
              <>
                <ButtonLink
                  href={ROUTES.onboarding.level}
                  className="h-[54px] min-w-[200px] rounded-xl text-base"
                >
                  {copy.start}
                </ButtonLink>
                <Link
                  href={ROUTES.onboarding.level}
                  onClick={() => setLevel('some')}
                  className={buttonClass({
                    variant: 'secondary',
                    className: 'h-[54px] rounded-xl text-base',
                  })}
                >
                  {copy.knowSome}
                </Link>
              </>
            )}
          </div>
        </main>
        <div className="hidden lg:block">
          <RoadmapPreview />
        </div>
      </div>

      <footer className="mx-auto flex w-full max-w-[480px] flex-col gap-1 pt-2 pb-4 lg:hidden">
        {returning ? (
          <ButtonLink size="lg" href={ROUTES.home} className="h-[54px]">
            {copy.continueLearning}
          </ButtonLink>
        ) : (
          <>
            <ButtonLink size="lg" href={ROUTES.onboarding.level} className="h-[54px]">
              {copy.start}
            </ButtonLink>
            <Link
              href={ROUTES.onboarding.level}
              onClick={() => setLevel('some')}
              className="text-brand-deep flex h-11 items-center justify-center text-sm font-semibold"
            >
              {copy.knowSome}
            </Link>
          </>
        )}
        <Link href={ROUTES.login} className={cn(loginLink, 'justify-center lg:hidden')}>
          {copy.haveAccount}
        </Link>
      </footer>
    </div>
  );
}
