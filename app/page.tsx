import type { Metadata } from 'next';
import { LandingScreen } from '@/features/onboarding/components/landing-screen';
import { vi } from '@/lib/copy/vi';
import { jsonLdString, landingJsonLd } from '@/lib/seo/json-ld';
import { ALLOW_INDEXING, openGraphDefaults } from '@/lib/seo/site';

export const metadata: Metadata = {
  title: { absolute: vi.seo.titleDefault },
  description: vi.seo.description,
  alternates: { canonical: '/' },
  openGraph: openGraphDefaults(vi.seo, '/'),
  // The only indexable page, and only on the production build.
  robots: ALLOW_INDEXING ? { index: true, follow: true } : { index: false, follow: false },
};

/** Public landing page. It sits outside the session gate, so a visit never signs anyone in. */
export default function Page() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString(landingJsonLd()) }}
      />
      <LandingScreen />
    </>
  );
}
