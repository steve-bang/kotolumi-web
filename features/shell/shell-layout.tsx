'use client';
import { useBrowserReminder } from './use-browser-reminder';
import { usePathname } from 'next/navigation';
import { AppShell } from '@/components/layout/app-shell';
import type { NavId } from '@/components/layout/nav-items';
import { vi } from '@/lib/copy/vi';
import { ROUTES } from '@/lib/routes';
import { useSyncStatus } from '@/stores/sync-status';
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
  const offline = useSyncStatus().state === 'offline';
  if (!onboarded) return null; // redirecting to onboarding
  return (
    <AppShell active={activeNav(pathname)} account={<AccountCard />}>
      {offline && (
        <p
          role="status"
          className="bg-achievement-bg text-achievement-text m-0 px-4 py-2 text-center text-[13px] leading-snug"
        >
          {vi.shell.offline}
        </p>
      )}
      {children}
    </AppShell>
  );
}
