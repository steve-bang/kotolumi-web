import Link from 'next/link';
import { buttonClass } from '@/components/ui/button';
import { CARD } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { initialOf } from '@/lib/account/credentials';
import { vi } from '@/lib/copy/vi';
import type { AccountInfo } from '@/lib/firebase/auth';
import { ROUTES } from '@/lib/routes';
import { cn } from '@/lib/utils/cn';

const copy = vi.account;

/** Who is using the app, at the top of Settings: the account, or the way to get one. */
export function AccountBlock({
  account,
  displayName,
  backupOn,
}: {
  account: AccountInfo;
  displayName: string;
  backupOn: boolean;
}) {
  const name = displayName || account.displayName || account.email?.split('@')[0] || '';

  if (account.isGuest) {
    return (
      <section aria-label={copy.title} className={cn(CARD, 'flex flex-col gap-3')}>
        <div className="flex items-center gap-4">
          <span className="bg-brand-subtle text-brand-foreground flex size-14 flex-none items-center justify-center rounded-full">
            <Icon name="account" size={32} />
          </span>
          <div className="min-w-0 flex-1">
            <div className="text-h5">{copy.guestName}</div>
            <div className="text-muted-foreground text-body-sm">{copy.guestHint}</div>
          </div>
        </div>
        <Link href={backupOn ? ROUTES.backup : ROUTES.register} className={buttonClass({})}>
          {backupOn ? copy.settingsLinkGuest : copy.settingsLinkGuestNoBackup}
        </Link>
      </section>
    );
  }

  return (
    <Link
      href={ROUTES.account}
      className={cn(
        CARD,
        'focus-visible:outline-focus flex items-center gap-4 focus-visible:outline-2',
      )}
    >
      <span
        aria-hidden="true"
        className="bg-brand-subtle text-brand-foreground text-h3 flex size-14 flex-none items-center justify-center rounded-full"
      >
        {initialOf(name, account.email)}
      </span>
      <span className="min-w-0 flex-1">
        <span className="text-h5 block truncate">{name}</span>
        <span className="text-muted-foreground text-body-sm block truncate">{account.email}</span>
        <span className="text-brand-foreground text-label mt-1 block">{copy.settingsLink}</span>
      </span>
      <Icon name="chevron" size={16} />
    </Link>
  );
}
