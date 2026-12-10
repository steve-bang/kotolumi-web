import { ROUTES } from '@/lib/routes';

export type NavId = 'home' | 'learn' | 'practice' | 'review' | 'journey' | 'settings';

export interface NavItem {
  id: NavId;
  /** Short label for the bottom bar; `long` for rail/sidebar when different. */
  label: string;
  long?: string;
  icon: string; // SVG path data (24×24, stroke)
  /** null until the screen exists: rendered as a disabled item instead of a dead link. */
  href: string | null;
}

export const NAV_ITEMS: NavItem[] = [
  {
    id: 'home',
    label: 'Trang chủ',
    icon: 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
    href: ROUTES.home,
  },
  {
    id: 'learn',
    label: 'Học',
    long: 'Lộ trình học',
    icon: 'M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2zM22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z',
    href: ROUTES.roadmap,
  },
  {
    id: 'practice',
    label: 'Luyện tập',
    icon: 'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z',
    href: ROUTES.practice,
  },
  { id: 'review', label: 'Ôn tập', icon: 'M21 12a9 9 0 1 1-3-6.7M21 4v5h-5', href: ROUTES.review },
  { id: 'journey', label: 'Hành trình', icon: 'M4 22V4M4 4h13l-2 4 2 4H4', href: ROUTES.journey },
];

export const SETTINGS_ITEM: NavItem = {
  id: 'settings',
  label: 'Cài đặt',
  icon: 'M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6',
  href: ROUTES.settings,
};
