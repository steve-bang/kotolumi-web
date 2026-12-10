import Image from 'next/image';
import { NavIcon, NavLink } from './nav-link';
import { NAV_ITEMS, SETTINGS_ITEM, type NavId, type NavItem } from './nav-items';

const rail = 'flex size-14 flex-col items-center justify-center gap-[3px] rounded-xl text-[10px]';

function RailItem({ item, active }: { item: NavItem; active: NavId }) {
  return (
    <NavLink
      item={item}
      active={item.id === active}
      className={rail}
      activeClassName="bg-brand-tint font-semibold text-brand-deep"
      idleClassName="font-medium text-ink-muted"
    >
      <NavIcon d={item.icon} size={22} />
      <span>{item.label}</span>
    </NavLink>
  );
}

/** Tablet navigation: 72px rail. */
export function RailNav({ active }: { active: NavId }) {
  return (
    <nav
      aria-label="Điều hướng chính"
      className="border-line sticky top-0 hidden h-dvh w-[72px] flex-none flex-col items-center gap-2 border-r bg-white px-2 py-4 md:flex lg:hidden"
    >
      <Image
        src="/brand/mark.png"
        alt="Kotolumi"
        width={40}
        height={32}
        className="h-10 w-10 object-contain"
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
