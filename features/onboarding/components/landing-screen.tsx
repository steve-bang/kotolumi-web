'use client';
import { Icon } from '@/components/ui/icon';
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
  'text-muted-foreground focus-visible:outline-focus inline-flex h-11 items-center text-body-sm underline focus-visible:outline-2';

function Check() {
  return (
    <span className="bg-brand-subtle flex size-[22px] flex-none items-center justify-center rounded-full">
      <Icon name="check" size={12} bold className="text-brand-foreground" />
    </span>
  );
}

function Perks() {
  return (
    <ul className="m-0 flex list-none flex-col gap-2 p-0">
      {copy.perks.map((p) => (
        <li key={p} className="text-body flex items-center gap-3 font-medium">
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
      className="bg-card-selected-bg relative h-[184px] overflow-hidden rounded-2xl"
    >
      <Image
        src="/brand/mark.png"
        alt=""
        width={128}
        height={128}
        className="brand-logo border-border bg-surface absolute top-1/2 left-1/2 size-32 -translate-x-1/2 -translate-y-1/2 rounded-3xl border object-contain p-6"
        priority
      />
      <div
        lang="ja"
        className="font-jp text-muted-foreground bg-error-bg text-h1 absolute top-[22px] right-7 flex size-14 items-center justify-center rounded-xl"
      >
        ア
      </div>
      <div
        lang="ja"
        className="font-jp text-achievement-text bg-achievement-bg text-h1 absolute bottom-[22px] left-7 flex size-14 items-center justify-center rounded-xl"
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
      className="border-border bg-surface rounded-xl border p-6"
    >
      <h2 className="text-h5 m-0">{copy.roadmapTitle}</h2>
      <p className="text-muted-foreground text-body-sm mt-1 mb-4">
        {copy.roadmapSub(phases.length)}
      </p>
      <ol className="m-0 flex list-none flex-col gap-2 p-0">
        {phases.map((p, i) => (
          <li
            key={p.code}
            className={cn(
              'flex items-center gap-3 rounded-lg px-3 py-2',
              i === 0 ? 'bg-card-selected-bg' : 'bg-background',
            )}
          >
            <span
              className={cn(
                'text-caption flex size-8 flex-none items-center justify-center rounded-full font-semibold',
                i === 0
                  ? 'bg-button-primary-bg text-button-primary-text'
                  : 'bg-muted text-muted-foreground',
              )}
            >
              {vi.roadmap.phaseNumber(p.number)}
            </span>
            <span className="text-label min-w-0 flex-1">{p.title}</span>
            <span
              className={cn(
                'text-overline rounded-full px-2 py-0.5',
                i === 0
                  ? 'bg-achievement-bg text-achievement-text'
                  : 'bg-muted text-muted-foreground',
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

const sectionH2 = 'm-0 text-h2 font-bold';

function HowSection() {
  return (
    <section
      id="how"
      aria-labelledby="how-h"
      className="border-border bg-surface -mx-4 border-y px-4 py-12 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8 lg:py-20"
    >
      <div className="max-w-dashboard mx-auto flex flex-col gap-5 lg:gap-8">
        <div className="flex flex-col gap-2">
          <h2 id="how-h" className={sectionH2}>
            {copy.howTitle}
          </h2>
          <p className="text-muted-foreground text-body m-0">{copy.howSub}</p>
        </div>
        <ol className="m-0 grid list-none grid-cols-1 gap-4 p-0 lg:grid-cols-3">
          {copy.how.map((h, i) => (
            <li
              key={h.title}
              className="border-border bg-surface flex flex-col gap-2 rounded-xl border p-6"
            >
              <span className="text-brand-foreground text-caption font-bold">
                {copy.howStep(i + 1)}
              </span>
              <h3 className="text-h4 m-0 font-bold">{h.title}</h3>
              <p className="text-muted-foreground text-body m-0">{h.desc}</p>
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
      className="border-border bg-surface -mx-4 border-t px-4 py-12 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8 lg:py-20"
    >
      <div className="max-w-lesson mx-auto flex flex-col gap-5 lg:gap-8">
        <h2 id="faq-h" className={cn(sectionH2, 'lg:text-center')}>
          {copy.faqTitle}
        </h2>
        <div className="flex flex-col gap-3">
          {copy.faq.map((f, i) => (
            <details
              key={f.q}
              open={i === 0}
              className="motion-disclosure group border-border bg-surface rounded-xl border px-4 sm:px-6"
            >
              <summary className="focus-visible:outline-focus text-body flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 font-semibold focus-visible:outline-2 [&::-webkit-details-marker]:hidden">
                {f.q}
                <Icon
                  name="chevronDown"
                  className="text-muted-foreground transition-transform group-open:rotate-180"
                />
              </summary>
              <p className="text-muted-foreground text-body mt-0 mb-4">{f.a}</p>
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
      className="bg-banner-bg text-banner-text -mx-4 px-4 py-12 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8 lg:py-20"
    >
      <div className="max-w-dashboard mx-auto flex flex-wrap items-center justify-between gap-6">
        <div className="flex flex-col gap-2 lg:max-w-xl">
          <h2 id="cta-h" className={sectionH2}>
            {copy.ctaTitle}
          </h2>
          <p className="text-banner-muted text-body m-0">{copy.ctaSub}</p>
        </div>
        <Link
          href={returning ? ROUTES.home : ROUTES.onboarding.level}
          className="text-banner-bg focus-visible:outline-banner-muted bg-banner-text text-body inline-flex h-12 w-full items-center justify-center rounded-md px-8 font-semibold focus-visible:outline-2 lg:w-auto"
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
    <footer className="border-border -mx-4 border-t px-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
      <div className="max-w-dashboard mx-auto flex flex-wrap items-center justify-between gap-x-6 gap-y-1 py-5">
        <span className="text-muted-foreground text-body-sm">{copy.footerNote}</span>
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
    <div className="max-w-dashboard mx-auto flex w-full flex-col px-4 sm:px-6 lg:px-8">
      <div className="flex min-h-dvh flex-col">
        <header className="flex items-center justify-between gap-3 pt-3 lg:py-6">
          <div className="flex items-center gap-3">
            <Image
              src="/brand/mark.png"
              alt=""
              width={36}
              height={29}
              className="brand-logo size-9 object-contain"
            />
            <span className="text-body font-semibold">{vi.onboarding.appName}</span>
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
                className="focus-visible:outline-focus text-body inline-flex h-11 items-center font-medium focus-visible:outline-2"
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
            <span className="bg-brand-subtle text-brand-foreground text-label hidden w-fit rounded-full px-3 py-1 lg:block">
              {copy.badge}
            </span>
            <div>
              {/* One <h1> for every width: the suffix only shows on wide screens. */}
              <h1 className="text-display m-0">
                {copy.title}
                <span className="hidden lg:inline">{copy.titleSuffixDesktop}</span>
              </h1>
              <p className="text-muted-foreground text-body mt-2 mb-0">{copy.sub}</p>
            </div>
            <Perks />
            <div className="hidden gap-3 lg:flex">
              {returning ? (
                <ButtonLink size="lg" href={ROUTES.home} className="w-auto min-w-[200px]">
                  {copy.continueLearning}
                </ButtonLink>
              ) : (
                <>
                  <ButtonLink
                    size="lg"
                    href={ROUTES.onboarding.level}
                    className="w-auto min-w-[200px]"
                  >
                    {copy.start}
                  </ButtonLink>
                  <Link
                    href={ROUTES.onboarding.level}
                    onClick={() => setLevel('some')}
                    className={buttonClass({
                      variant: 'secondary',
                      size: 'lg',
                      className: 'w-auto',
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

        <footer className="max-w-form mx-auto flex w-full flex-col gap-1 pt-2 pb-4 lg:hidden">
          {returning ? (
            <ButtonLink size="lg" href={ROUTES.home}>
              {copy.continueLearning}
            </ButtonLink>
          ) : (
            <>
              <ButtonLink size="lg" href={ROUTES.onboarding.level}>
                {copy.start}
              </ButtonLink>
              <Link
                href={ROUTES.onboarding.level}
                onClick={() => setLevel('some')}
                className="text-brand-foreground text-label flex h-11 items-center justify-center"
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
      <div className="py-12 lg:hidden">
        <RoadmapPreview />
      </div>
      <FaqSection />
      <FinalCta returning={returning} />
      <SiteFooter />
    </div>
  );
}
