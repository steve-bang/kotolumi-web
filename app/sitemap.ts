import type { MetadataRoute } from 'next';
import { absoluteUrl } from '@/lib/seo/site';

export const dynamic = 'force-static';

/** Public, indexable pages only. Add a page here when it ships with real, crawlable content. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: absoluteUrl('/'), changeFrequency: 'weekly', priority: 1 }];
}
