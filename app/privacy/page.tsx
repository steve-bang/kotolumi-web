import type { Metadata } from 'next';
import { LegalDocument } from '@/features/legal/components/legal-document';
import { privacyDoc } from '@/lib/copy/legal';
import { ALLOW_INDEXING } from '@/lib/seo/site';

export const metadata: Metadata = {
  title: privacyDoc.title,
  description: privacyDoc.description,
  alternates: { canonical: '/privacy/' },
  robots: ALLOW_INDEXING ? { index: true, follow: true } : { index: false, follow: false },
};

/** Public page, outside the session gate: reading it never signs anyone in. */
export default function Page() {
  return <LegalDocument doc={privacyDoc} current="privacy" />;
}
