import { BottomNav } from './bottom-nav';
import type { NavId } from './nav-items';
import { RailNav } from './rail-nav';
import { Sidebar } from './sidebar';

interface Props {
  active: NavId;
  /** Account card at the bottom of the desktop sidebar. */
  account: React.ReactNode;
  children: React.ReactNode;
}

/** Bottom bar on phones, rail on tablets, sidebar on desktops. */
export function AppShell({ active, account, children }: Props) {
  return (
    <div className="flex min-h-dvh">
      <Sidebar active={active} account={account} />
      <RailNav active={active} />
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex-1">{children}</div>
        <BottomNav active={active} />
      </div>
    </div>
  );
}
