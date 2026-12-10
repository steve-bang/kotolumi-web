'use client';
import { useBrowserReminder } from './use-browser-reminder';
import { usePathname } from 'next/navigation';
import { AppShell } from '@/components/layout/app-shell';
import type { NavId } from '@/components/layout/nav-items';
import { ROUTES } from '@/lib/routes';
import { AccountCard } from './account-card';
import { useOnboardingGuard } from './use-onboarding-guard';

const SECTIONS: [string, NavId][] = [
  [ROUTES.roadmap, 'learn'],
  [ROUTES.practice, 'practice'],
  [ROUTES.review, 'review'],
  [ROUTES.journey, 'journey'],
  [ROUTES.settings, 'settings'],
  [ROUTES.account, 'settings'],
];

function activeNav(pathname: string): NavId {
  return SECTIONS.find(([route]) => pathname.startsWith(route.slice(0, -1)))?.[1] ?? 'home';
}

export function ShellLayout({ children }: { children: React.ReactNode }) {
  const onboarded = useOnboardingGuard();
  useBrowserReminder();
  const pathname = usePathname();
  if (!onboarded) return null; // redirecting to onboarding
  return (
    <AppShell active={activeNav(pathname)} account={<AccountCard />}>
      {children}
    </AppShell>
  );
}
