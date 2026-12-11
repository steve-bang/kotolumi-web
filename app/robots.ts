import type { MetadataRoute } from 'next';
import { absoluteUrl, ALLOW_INDEXING } from '@/lib/seo/site';

export const dynamic = 'force-static';

export default function robots(): MetadataRoute.Robots {
  if (!ALLOW_INDEXING) return { rules: { userAgent: '*', disallow: '/' } };
  return {
    // Only the landing page and the legal pages are public content; the learner app is per-device and not worth crawling.
    rules: { userAgent: '*', allow: ['/$', '/terms/', '/privacy/'], disallow: '/' },
    sitemap: absoluteUrl('/sitemap.xml'),
  };
}
