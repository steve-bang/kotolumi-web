import { cn } from '@/lib/utils/cn';
import { NavIcon, NavLink } from './nav-link';
import { NAV_ITEMS, type NavId } from './nav-items';

export function BottomNav({ active }: { active: NavId }) {
  return (
    <nav
      aria-label="Điều hướng chính"
      className="border-line sticky bottom-0 z-10 flex h-[72px] border-t bg-white pb-[env(safe-area-inset-bottom,0px)] md:hidden"
    >
      {NAV_ITEMS.map((item) => {
        const on = item.id === active;
        return (
          <NavLink
            key={item.id}
            item={item}
            active={on}
            className="relative flex min-w-11 flex-1 flex-col items-center justify-center gap-1 text-[11px]"
            activeClassName="font-semibold text-brand-deep"
            idleClassName="font-medium text-ink-muted"
          >
            <span
              className={cn(
                'absolute top-0 left-1/2 h-[3px] w-7 -translate-x-1/2 rounded-b-[3px]',
                on ? 'bg-brand' : 'bg-transparent',
              )}
            />
            <NavIcon d={item.icon} size={24} />
            <span>{item.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );
}
