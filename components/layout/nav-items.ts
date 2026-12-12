import type { IconName } from '@/components/ui/icon';
import { ROUTES } from '@/lib/routes';

export type NavId = 'home' | 'learn' | 'practice' | 'review' | 'journey' | 'settings';

export interface NavItem {
  id: NavId;
  /** Short label for the bottom bar; `long` for rail/sidebar when different. */
  label: string;
  long?: string;
  icon: IconName;
  /** null until the screen exists: rendered as a disabled item instead of a dead link. */
  href: string | null;
}

export const NAV_ITEMS: NavItem[] = [
  {
    id: 'home',
    label: 'Trang chủ',
    icon: 'home',
    href: ROUTES.home,
  },
  {
    id: 'learn',
    label: 'Học',
    long: 'Lộ trình học',
    icon: 'learn',
    href: ROUTES.roadmap,
  },
  {
    id: 'practice',
    label: 'Luyện tập',
    icon: 'practice',
    href: ROUTES.practice,
  },
  { id: 'review', label: 'Ôn tập', icon: 'review', href: ROUTES.review },
  { id: 'journey', label: 'Hành trình', icon: 'progress', href: ROUTES.journey },
];

export const SETTINGS_ITEM: NavItem = {
  id: 'settings',
  label: 'Cài đặt',
  icon: 'settings',
  href: ROUTES.settings,
};
