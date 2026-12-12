import type { Metadata, Viewport } from 'next';
import './globals.css';
import { vi } from '@/lib/copy/vi';
import { OG_IMAGE, openGraphDefaults, SITE_ORIGIN } from '@/lib/seo/site';
import { ToastHost } from '@/components/ui/toast-host';
import { ThemeSync } from '@/features/theme/theme-sync';
import { THEME_SCRIPT } from '@/lib/theme/theme';

const { seo } = vi;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_ORIGIN),
  title: { default: seo.titleDefault, template: seo.titleTemplate },
  description: seo.description,
  applicationName: seo.name,
  // Every page is kept out of search results unless it opts in (see app/page.tsx) and the build
  // is the production one. Learner pages hold per-device progress, so they are never indexable.
  robots: { index: false, follow: false },
  openGraph: openGraphDefaults(seo),
  twitter: {
    card: 'summary_large_image',
    title: seo.titleDefault,
    description: seo.description,
    images: [OG_IMAGE.path],
  },
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#1ca0b1' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // The head script sets data-theme before React hydrates.
    <html lang="vi" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="min-h-dvh antialiased">
        {children}
        <ToastHost />
        <ThemeSync />
      </body>
    </html>
  );
}
