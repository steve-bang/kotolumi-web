'use client';
import { usePathname } from 'next/navigation';
import { AppShell } from '@/components/layout/app-shell';
import type { NavId } from '@/components/layout/nav-items';
import { ROUTES } from '@/lib/routes';
import { AccountCard } from './account-card';
import { useOnboardingGuard } from './use-onboarding-guard';

function activeNav(pathname: string): NavId {
  return pathname.startsWith(ROUTES.roadmap.slice(0, -1)) ? 'learn' : 'home';
}

export function ShellLayout({ children }: { children: React.ReactNode }) {
  const onboarded = useOnboardingGuard();
  const pathname = usePathname();
  if (!onboarded) return null; // redirecting to onboarding
  return (
    <AppShell active={activeNav(pathname)} account={<AccountCard />}>
      {children}
    </AppShell>
  );
}
