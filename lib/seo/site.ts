/**
 * Site-wide SEO settings, read once from build-time env (public by design: they end up in the HTML).
 *
 * - NEXT_PUBLIC_SITE_URL: the canonical origin, e.g. https://boostjuku.com (no path).
 * - NEXT_PUBLIC_ALLOW_INDEXING: "true" only on the production build. Dev and preview builds stay
 *   out of search results so they never compete with, or leak into, the real site.
 */
const FALLBACK_ORIGIN = 'http://localhost:3000';

/** Normalises a configured origin: trims, drops trailing slashes, falls back when blank or invalid. */
export function normalizeOrigin(raw: string | undefined): string {
  const value = (raw ?? '').trim().replace(/\/+$/, '');
  if (!value) return FALLBACK_ORIGIN;
  try {
    return new URL(value).origin;
  } catch {
    return FALLBACK_ORIGIN;
  }
}

export const SITE_ORIGIN = normalizeOrigin(process.env.NEXT_PUBLIC_SITE_URL);
export const ALLOW_INDEXING = process.env.NEXT_PUBLIC_ALLOW_INDEXING === 'true';

/** Absolute URL for a site path ("/" or "/brand/og.png"). */
export function absoluteUrl(path: string, origin: string = SITE_ORIGIN): string {
  return new URL(path, origin).toString();
}

export const OG_IMAGE = { path: '/brand/og.png', width: 1200, height: 630 } as const;

/** Open Graph block shared by the root layout and pages that override `openGraph` (Next replaces it, not merges). */
export function openGraphDefaults(
  v: { name: string; titleDefault: string; description: string; ogAlt: string },
  url?: string,
) {
  return {
    type: 'website' as const,
    siteName: v.name,
    locale: 'vi_VN',
    title: v.titleDefault,
    description: v.description,
    ...(url ? { url } : {}),
    images: [{ url: OG_IMAGE.path, width: OG_IMAGE.width, height: OG_IMAGE.height, alt: v.ogAlt }],
  };
}
