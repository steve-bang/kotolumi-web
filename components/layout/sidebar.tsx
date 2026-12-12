import { Icon } from '@/components/ui/icon';
import Image from 'next/image';
import { cn } from '@/lib/utils/cn';
import { NavLink } from './nav-link';
import { NAV_ITEMS, SETTINGS_ITEM, type NavId, type NavItem } from './nav-items';

function SideItem({ item, active }: { item: NavItem; active: NavId }) {
  const on = item.id === active;
  return (
    <NavLink
      item={item}
      active={on}
      className="text-body-sm flex h-11 items-center gap-3 rounded-md px-3"
      activeClassName="bg-nav-active-bg font-semibold text-nav-active-text [&_svg]:text-nav-active-icon"
      idleClassName="font-medium text-nav-text hover:text-nav-hover-text"
    >
      <span
        className={cn('h-5 w-[3px] rounded-full', on ? 'bg-nav-active-icon' : 'bg-transparent')}
      />
      <Icon name={item.icon} />
      <span>{item.long ?? item.label}</span>
    </NavLink>
  );
}

/** Desktop navigation: 240px sidebar with the account card. */
export function Sidebar({ active, account }: { active: NavId; account: React.ReactNode }) {
  return (
    <nav
      aria-label="Điều hướng chính"
      className="border-border bg-surface sticky top-0 hidden h-dvh w-60 flex-none flex-col gap-8 border-r px-4 py-6 lg:flex"
    >
      <div className="px-2">
        <Image
          src="/brand/lockup.png"
          alt="Kotolumi"
          width={156}
          height={30}
          className="brand-logo h-[30px] w-auto"
          priority
        />
      </div>
      <ul className="m-0 flex flex-1 list-none flex-col gap-1 p-0">
        {NAV_ITEMS.map((item) => (
          <li key={item.id}>
            <SideItem item={item} active={active} />
          </li>
        ))}
      </ul>
      <div className="flex flex-col gap-3">
        <SideItem item={SETTINGS_ITEM} active={active} />
        {account}
      </div>
    </nav>
  );
}
