import Link from 'next/link';
import { Icon } from '@/components/ui/icon';
import { vi } from '@/lib/copy/vi';
import { ROUTES } from '@/lib/routes';
import { cn } from '@/lib/utils/cn';

/**
 * The phone's way to Settings and the account: the bottom bar has no room for it. Wider screens
 * already list Settings in the rail and sidebar, so this is hidden there.
 */
export function SettingsLink({ className }: { className?: string }) {
  return (
    <Link
      href={ROUTES.settings}
      aria-label={vi.account.entry}
      className={cn(
        'border-border bg-surface text-muted-foreground hover:text-foreground focus-visible:outline-focus flex size-11 flex-none items-center justify-center rounded-full border focus-visible:outline-2 md:hidden',
        className,
      )}
    >
      <Icon name="account" size={24} />
    </Link>
  );
}
