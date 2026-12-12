import Image from 'next/image';
import Link from 'next/link';
import { legalCommon, type LegalDoc } from '@/lib/copy/legal';
import { vi } from '@/lib/copy/vi';
import { formatLegalDate, LEGAL, LEGAL_EFFECTIVE_DATE } from '@/lib/legal/config';
import { ROUTES } from '@/lib/routes';

const c = legalCommon;

/** A public legal page: static, readable, no session. Both documents share this layout. */
export function LegalDocument({ doc, current }: { doc: LegalDoc; current: 'terms' | 'privacy' }) {
  const other =
    current === 'terms'
      ? { href: ROUTES.privacy, label: c.otherPrivacy }
      : { href: ROUTES.terms, label: c.otherTerms };
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[760px] flex-col px-5 lg:px-8">
      <header className="flex items-center justify-between gap-3 py-4">
        <Link
          href={ROUTES.root}
          className="focus-visible:outline-focus flex items-center gap-2.5 focus-visible:outline-2"
        >
          <Image
            src="/brand/mark.png"
            alt=""
            width={32}
            height={26}
            className="brand-logo size-8 object-contain"
          />
          <span className="text-base font-semibold">{vi.onboarding.appName}</span>
        </Link>
        <Link
          href={ROUTES.root}
          className="text-muted-foreground focus-visible:outline-focus inline-flex h-11 items-center text-sm underline focus-visible:outline-2"
        >
          {c.backHome}
        </Link>
      </header>

      <main className="flex-1 pt-4 pb-12">
        <h1 className="m-0 text-[30px] leading-tight font-bold tracking-[-0.01em] lg:text-4xl">
          {doc.title}
        </h1>
        <p className="text-muted-foreground mt-2 mb-0 text-sm">
          {c.updated(formatLegalDate(LEGAL_EFFECTIVE_DATE))}
        </p>
        {doc.intro.map((p) => (
          <p key={p} className="mt-5 mb-0 text-base leading-relaxed">
            {p}
          </p>
        ))}
        <p className="bg-card-selected-bg text-muted-foreground mt-4 mb-0 rounded-xl px-4 py-3 text-[13px] leading-relaxed">
          {c.draftNote}
        </p>

        <nav aria-label={c.toc} className="border-border bg-surface mt-8 rounded-2xl border p-5">
          <h2 className="m-0 text-sm font-semibold">{c.toc}</h2>
          <ol className="m-0 mt-2 flex list-none flex-col gap-0.5 p-0">
            {doc.sections.map((s) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  className="text-brand-foreground focus-visible:outline-focus inline-flex min-h-9 items-center text-[15px] underline focus-visible:outline-2"
                >
                  {s.heading}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        {doc.sections.map((s) => (
          <section key={s.id} id={s.id} aria-labelledby={`${s.id}-h`} className="mt-10 scroll-mt-4">
            <h2 id={`${s.id}-h`} className="m-0 text-xl font-bold lg:text-2xl">
              {s.heading}
            </h2>
            {s.paragraphs?.map((p) => (
              <p key={p} className="mt-3 mb-0 text-base leading-relaxed">
                {p}
              </p>
            ))}
            {s.items && (
              <ul className="mt-3 mb-0 flex list-disc flex-col gap-2 pl-6 text-base leading-relaxed">
                {s.items.map((i) => (
                  <li key={i}>{i}</li>
                ))}
              </ul>
            )}
            {s.after?.map((p) => (
              <p key={p} className="mt-3 mb-0 text-base leading-relaxed">
                {p}
              </p>
            ))}
          </section>
        ))}

        <section id="lien-he" aria-labelledby="lien-he-h" className="mt-10 scroll-mt-4">
          <h2 id="lien-he-h" className="m-0 text-xl font-bold lg:text-2xl">
            {c.contactLabel}
          </h2>
          <p className="mt-3 mb-0 text-base leading-relaxed">
            {LEGAL.operator}
            {': '}
            {LEGAL.contactEmail ? (
              <a
                href={`mailto:${LEGAL.contactEmail}`}
                className="text-brand-foreground focus-visible:outline-focus underline focus-visible:outline-2"
              >
                {LEGAL.contactEmail}
              </a>
            ) : (
              c.contactMissing
            )}
          </p>
        </section>
      </main>

      <footer className="border-border flex flex-wrap items-center justify-between gap-x-6 border-t py-4">
        <Link
          href={other.href}
          className="text-brand-foreground focus-visible:outline-focus inline-flex h-11 items-center text-sm underline focus-visible:outline-2"
        >
          {other.label}
        </Link>
        <span className="text-muted-foreground text-sm">{vi.landing.footerNote}</span>
      </footer>
    </div>
  );
}
