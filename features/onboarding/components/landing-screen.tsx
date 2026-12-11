'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { ButtonLink, buttonClass } from '@/components/ui/button';
import { vi } from '@/lib/copy/vi';
import { ROUTES } from '@/lib/routes';
import { hasOnboardedHere, isReturningHere } from '@/lib/repo';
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
function RoadmapPreview({ id }: { id?: string }) {
  const { state } = useRoadmapContent();
  if (state.status !== 'ready') return null;
  const phases = state.data.phases;
  return (
    <section
      id={id}
      aria-label={copy.roadmapTitle}
      className="border-line rounded-3xl border bg-white p-6"
    >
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

const sectionH2 = 'm-0 text-[26px] leading-tight font-bold lg:text-4xl';

function HowSection() {
  return (
    <section
      id="how"
      aria-labelledby="how-h"
      className="border-line -mx-5 border-y bg-white px-5 py-10 lg:-mx-10 lg:px-10 lg:py-[72px]"
    >
      <div className="mx-auto flex max-w-[1184px] flex-col gap-5 lg:gap-8">
        <div className="flex flex-col gap-1.5">
          <h2 id="how-h" className={sectionH2}>
            {copy.howTitle}
          </h2>
          <p className="text-ink-muted m-0 text-[15px] leading-relaxed lg:text-[17px]">
            {copy.howSub}
          </p>
        </div>
        <ol className="m-0 grid list-none grid-cols-1 gap-4 p-0 lg:grid-cols-3">
          {copy.how.map((h, i) => (
            <li
              key={h.title}
              className="border-line flex flex-col gap-2 rounded-3xl border bg-white p-6"
            >
              <span className="text-brand-deep text-xs font-bold tracking-[0.08em]">
                {copy.howStep(i + 1)}
              </span>
              <h3 className="m-0 text-xl font-bold">{h.title}</h3>
              <p className="text-ink-muted m-0 text-[15px] leading-relaxed">{h.desc}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function FaqSection() {
  return (
    <section
      id="faq"
      aria-labelledby="faq-h"
      className="border-line -mx-5 border-t bg-white px-5 py-10 lg:-mx-10 lg:px-10 lg:py-[72px]"
    >
      <div className="mx-auto flex max-w-[820px] flex-col gap-5 lg:gap-7">
        <h2 id="faq-h" className={cn(sectionH2, 'lg:text-center')}>
          {copy.faqTitle}
        </h2>
        <div className="flex flex-col gap-2.5">
          {copy.faq.map((f, i) => (
            <details
              key={f.q}
              open={i === 0}
              className="group border-line rounded-2xl border bg-white px-5"
            >
              <summary className="focus-visible:outline-brand flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 text-base font-semibold focus-visible:outline-2 [&::-webkit-details-marker]:hidden">
                {f.q}
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  className="text-ink-muted flex-none transition-transform group-open:rotate-180"
                >
                  <path d="M6 9l6 6 6-6" />
                </svg>
              </summary>
              <p className="text-ink-muted mt-0 mb-4 text-[15px] leading-relaxed">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function FinalCta({ returning }: { returning: boolean }) {
  return (
    <section
      aria-labelledby="cta-h"
      className="bg-brand-deep -mx-5 px-5 py-12 text-white lg:-mx-10 lg:px-10 lg:py-[72px]"
    >
      <div className="mx-auto flex max-w-[1184px] flex-wrap items-center justify-between gap-6">
        <div className="flex flex-col gap-2 lg:max-w-xl">
          <h2 id="cta-h" className={sectionH2}>
            {copy.ctaTitle}
          </h2>
          <p className="text-brand-tint m-0 text-[15px] leading-relaxed lg:text-[17px]">
            {copy.ctaSub}
          </p>
        </div>
        <Link
          href={returning ? ROUTES.home : ROUTES.onboarding.level}
          className="text-brand-deep focus-visible:outline-brand-tint inline-flex h-[54px] w-full items-center justify-center rounded-xl bg-white px-7 text-base font-semibold focus-visible:outline-2 lg:w-auto"
        >
          {returning ? copy.continueLearning : copy.start}
        </Link>
      </div>
    </section>
  );
}

const FOOTER_LINKS: { href: string; label: string }[] = [
  { href: ROUTES.terms, label: vi.legalLinks.terms },
  { href: ROUTES.privacy, label: vi.legalLinks.privacy },
  { href: ROUTES.login, label: copy.login },
];

function SiteFooter() {
  return (
    <footer className="border-line -mx-5 border-t px-5 lg:-mx-10 lg:px-10">
      <div className="mx-auto flex max-w-[1184px] flex-wrap items-center justify-between gap-x-6 gap-y-1 py-5">
        <span className="text-ink-muted text-sm">{copy.footerNote}</span>
        <nav aria-label={copy.footerNav}>
          <div className="flex flex-wrap gap-x-5">
            {FOOTER_LINKS.map(({ href, label }) => (
              <Link key={href} href={href} className={cn(loginLink, 'no-underline')}>
                {label}
              </Link>
            ))}
          </div>
        </nav>
      </div>
    </footer>
  );
}

export function LandingScreen() {
  const setLevel = useOnboardingStore((s) => s.setLevel);
  // The page never signs anyone in. A quick local hint avoids a flash for returning learners, then
  // the restored sign-in confirms it: after a sign-out the device holds a new guest, and "continue"
  // would only bounce back here.
  const hint = useSyncExternalStore(noSubscribe, hasOnboardedHere, () => false);
  const [confirmed, setConfirmed] = useState<boolean | null>(null);
  useEffect(() => {
    let live = true;
    void isReturningHere().then((v) => live && setConfirmed(v));
    return () => {
      live = false;
    };
  }, []);
  const returning = hint && confirmed !== false;
  return (
    <div className="mx-auto flex w-full max-w-[1184px] flex-col px-5 lg:px-10">
      <div className="flex min-h-dvh flex-col">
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
          <nav aria-label="Điều hướng chính" className="hidden items-center gap-5 lg:flex">
            {[
              ['#how', copy.navHow],
              ['#roadmap', copy.navRoadmap],
              ['#faq', copy.navFaq],
            ].map(([href, label]) => (
              <a
                key={href}
                href={href}
                className="focus-visible:outline-brand inline-flex h-11 items-center text-[15px] font-medium focus-visible:outline-2"
              >
                {label}
              </a>
            ))}
          </nav>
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
              {/* One <h1> for every width: the suffix only shows on wide screens. */}
              <h1 className="m-0 text-[30px] leading-tight font-bold tracking-[-0.01em] lg:text-5xl lg:leading-[1.15] lg:tracking-[-0.02em]">
                {copy.title}
                <span className="hidden lg:inline">{copy.titleSuffixDesktop}</span>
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
      <HowSection />
      <div className="py-10 lg:hidden">
        <RoadmapPreview />
      </div>
      <FaqSection />
      <FinalCta returning={returning} />
      <SiteFooter />
    </div>
  );
}
