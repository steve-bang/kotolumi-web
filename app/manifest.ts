import type { MetadataRoute } from 'next';
import { vi } from '@/lib/copy/vi';
import { ROUTES } from '@/lib/routes';

export const dynamic = 'force-static';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: vi.seo.titleDefault,
    short_name: vi.seo.shortName,
    description: vi.seo.description,
    lang: 'vi',
    start_url: ROUTES.home,
    scope: '/',
    display: 'standalone',
    background_color: '#f7f5ef',
    theme_color: '#587a62',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
