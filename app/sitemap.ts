import type { MetadataRoute } from 'next';
import { ROUTES } from '@/lib/routes';
import { absoluteUrl } from '@/lib/seo/site';

export const dynamic = 'force-static';

/** Public, indexable pages only. Add a page here when it ships with real, crawlable content. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: absoluteUrl(ROUTES.root), changeFrequency: 'weekly', priority: 1 },
    { url: absoluteUrl(ROUTES.terms), changeFrequency: 'yearly', priority: 0.3 },
    { url: absoluteUrl(ROUTES.privacy), changeFrequency: 'yearly', priority: 0.3 },
  ];
}
