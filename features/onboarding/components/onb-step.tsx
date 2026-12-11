'use client';
import Link from 'next/link';
import { vi } from '@/lib/copy/vi';
import { ROUTES } from '@/lib/routes';
import { cn } from '@/lib/utils/cn';
import { useLeaveIfOnboarded } from '../use-leave-if-onboarded';

export const ONBOARDING_STEPS = 5;

interface Props {
  /** 1-based, of ONBOARDING_STEPS. */
  step: number;
  backHref: string;
  title: string;
  sub: string;
  children: React.ReactNode;
  /** Primary action(s) pinned to the bottom. */
  footer: React.ReactNode;
}

/** Shared frame of onboarding steps 1–4: back, progress bars, skip, title, content, footer. */
export function OnbStep({ step, backHref, title, sub, children, footer }: Props) {
  if (useLeaveIfOnboarded()) return null;
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col md:max-w-[560px]">
      <header className="flex items-center gap-1.5 px-2 pt-2 pb-1">
        <Link
          href={backHref}
          aria-label={vi.common.back}
          className="text-ink-muted focus-visible:outline-brand flex size-11 items-center justify-center focus-visible:outline-2"
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M15 6l-6 6 6 6" />
          </svg>
        </Link>
        <ol
          aria-label={vi.onboarding.stepOf(step, ONBOARDING_STEPS)}
          className="m-0 flex flex-1 list-none gap-1 p-0"
        >
          {Array.from({ length: ONBOARDING_STEPS }, (_, i) => (
            <li
              key={i}
              className={cn(
                'h-1.5 flex-1 rounded-full',
                i < step - 1 ? 'bg-brand' : i === step - 1 ? 'bg-brand-light' : 'bg-line',
              )}
            />
          ))}
        </ol>
        <Link
          href={ROUTES.onboarding.ready}
          className="text-ink-muted focus-visible:outline-brand flex h-11 items-center px-2.5 text-sm font-medium focus-visible:outline-2"
        >
          {vi.common.skip}
        </Link>
      </header>
      <main className="flex flex-1 flex-col gap-4 px-5 pt-3 pb-2">
        <div>
          <h1 className="m-0 text-[26px] leading-tight font-bold tracking-[-0.01em]">{title}</h1>
          <p className="text-ink-muted mt-2 mb-0 text-[15px] leading-normal">{sub}</p>
        </div>
        {children}
      </main>
      <footer className="flex flex-col gap-2 px-4 pt-3 pb-6">{footer}</footer>
    </div>
  );
}
