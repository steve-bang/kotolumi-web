import { Icon } from '@/components/ui/icon';
import { cn } from '@/lib/utils/cn';
import { NavLink } from './nav-link';
import { NAV_ITEMS, type NavId } from './nav-items';

export function BottomNav({ active }: { active: NavId }) {
  return (
    <nav
      aria-label="Điều hướng chính"
      className="border-border bg-surface sticky bottom-0 z-10 flex h-[72px] border-t pb-[env(safe-area-inset-bottom,0px)] md:hidden"
    >
      {NAV_ITEMS.map((item) => {
        const on = item.id === active;
        return (
          <NavLink
            key={item.id}
            item={item}
            active={on}
            className="text-overline relative flex min-w-0 flex-1 flex-col items-center justify-center gap-1"
            activeClassName="font-semibold text-nav-active-text [&_svg]:text-nav-active-icon"
            idleClassName="font-medium text-nav-text hover:text-nav-hover-text"
          >
            <span
              className={cn(
                'absolute top-0 left-1/2 h-[3px] w-7 -translate-x-1/2 rounded-b-full',
                on ? 'bg-nav-active-icon' : 'bg-transparent',
              )}
            />
            <Icon name={item.icon} size={24} />
            <span>{item.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );
}
