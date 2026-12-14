import Link from 'next/link';
import { vi } from '@/lib/copy/vi';
import { ROUTES } from '@/lib/routes';

const copy = vi.auth;
const link =
  'text-brand-foreground focus-visible:outline-focus whitespace-nowrap underline focus-visible:outline-2';

/** Replaces the sign-up checkbox: continuing with Google is the agreement. */
export function ConsentNote() {
  return (
    <p className="text-muted-foreground text-caption m-0 text-center">
      {copy.googleOnly.consentBefore}{' '}
      <Link href={ROUTES.terms} target="_blank" rel="noopener" className={link}>
        {copy.register.terms}
      </Link>{' '}
      {copy.register.and}{' '}
      <Link href={ROUTES.privacy} target="_blank" rel="noopener" className={link}>
        {copy.register.privacy}
      </Link>
      .
    </p>
  );
}
