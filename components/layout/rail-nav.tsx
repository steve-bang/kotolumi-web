import { Icon } from '@/components/ui/icon';
import Image from 'next/image';
import { NavLink } from './nav-link';
import { NAV_ITEMS, SETTINGS_ITEM, type NavId, type NavItem } from './nav-items';

const rail = 'flex size-14 flex-col items-center justify-center gap-[3px] rounded-xl text-[10px]';

function RailItem({ item, active }: { item: NavItem; active: NavId }) {
  return (
    <NavLink
      item={item}
      active={item.id === active}
      className={rail}
      activeClassName="bg-nav-active-bg font-semibold text-nav-active-text [&_svg]:text-nav-active-icon"
      idleClassName="font-medium text-nav-text hover:text-nav-hover-text"
    >
      <Icon name={item.icon} />
      <span>{item.label}</span>
    </NavLink>
  );
}

/** Tablet navigation: 72px rail. */
export function RailNav({ active }: { active: NavId }) {
  return (
    <nav
      aria-label="Điều hướng chính"
      className="border-border bg-surface sticky top-0 hidden h-dvh w-[72px] flex-none flex-col items-center gap-2 border-r px-2 py-4 md:flex lg:hidden"
    >
      <Image
        src="/brand/mark.png"
        alt="Kotolumi"
        width={40}
        height={32}
        className="brand-logo h-10 w-10 object-contain"
        priority
      />
      <ul className="m-0 flex flex-1 list-none flex-col items-center gap-1.5 p-0">
        {NAV_ITEMS.map((item) => (
          <li key={item.id}>
            <RailItem item={item} active={active} />
          </li>
        ))}
      </ul>
      <RailItem item={SETTINGS_ITEM} active={active} />
    </nav>
  );
}
