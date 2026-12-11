import { vi } from '@/lib/copy/vi';
import { absoluteUrl, OG_IMAGE } from './site';

/** Serialises JSON-LD for a <script> tag; "<" is escaped so content can never close the tag. */
export function jsonLdString(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

/** Structured data for the public landing page: site, free course and the visible FAQ. */
export function landingJsonLd() {
  const { name, description } = vi.seo;
  const home = absoluteUrl('/');
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${home}#website`,
        url: home,
        name,
        description,
        inLanguage: 'vi',
      },
      {
        '@type': 'Course',
        '@id': `${home}#course`,
        name: vi.seo.courseName,
        description: vi.seo.courseDescription,
        inLanguage: 'vi',
        isAccessibleForFree: true,
        image: absoluteUrl(OG_IMAGE.path),
        provider: { '@type': 'Organization', name, url: home },
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'VND', category: 'Free' },
        hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'online' },
      },
      {
        '@type': 'FAQPage',
        mainEntity: vi.landing.faq.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      },
    ],
  };
}
