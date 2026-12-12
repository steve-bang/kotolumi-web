import Link from 'next/link';
import { cn } from '@/lib/utils/cn';
import type { NavItem } from './nav-items';

interface Props {
  item: NavItem;
  active: boolean;
  className: string;
  activeClassName: string;
  idleClassName: string;
  children: React.ReactNode;
}

/**
 * A nav entry. Screens that do not exist yet render as a disabled item (not a dead link) so the
 * layout matches the design while keyboard and screen-reader users are not sent to a 404.
 */
export function NavLink({
  item,
  active,
  className,
  activeClassName,
  idleClassName,
  children,
}: Props) {
  const classes = cn(className, active ? activeClassName : idleClassName);
  if (!item.href) {
    return (
      <span
        aria-disabled="true"
        className={cn(classes, 'text-nav-disabled-text cursor-not-allowed')}
      >
        {children}
      </span>
    );
  }
  return (
    <Link
      href={item.href}
      aria-current={active ? 'page' : undefined}
      className={cn(
        classes,
        'focus-visible:outline-focus focus-visible:outline-2 focus-visible:outline-offset-[-2px]',
      )}
    >
      {children}
    </Link>
  );
}
