import Link from 'next/link';
import { cn } from '@/lib/utils/cn';
import type { NavItem } from './nav-items';

export function NavIcon({ d, size }: { d: string; size: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={d} />
    </svg>
  );
}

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
      <span aria-disabled="true" className={cn(classes, 'cursor-not-allowed opacity-50')}>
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
        'focus-visible:outline-brand focus-visible:outline-2 focus-visible:outline-offset-[-2px]',
      )}
    >
      {children}
    </Link>
  );
}
