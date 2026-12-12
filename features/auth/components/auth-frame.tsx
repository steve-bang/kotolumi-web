import Image from 'next/image';
import Link from 'next/link';
import { Icon } from '@/components/ui/icon';
import { vi } from '@/lib/copy/vi';

const copy = vi.auth;

function Logo() {
  return (
    <Image
      src="/brand/lockup.png"
      alt="Kotolumi"
      width={156}
      height={30}
      className="brand-logo h-[30px] w-auto self-start object-contain"
      priority
    />
  );
}

function BrandPanel() {
  return (
    <section
      aria-label="Kotolumi"
      className="bg-card-selected-bg hidden flex-1 basis-[440px] flex-col justify-between gap-8 p-14 lg:flex"
    >
      <Logo />
      <div className="flex flex-col gap-4">
        <p
          lang="ja"
          className="font-jp text-brand-foreground m-0 text-[56px] leading-none font-bold"
        >
          日本語
        </p>
        <p className="m-0 max-w-[340px] text-[28px] leading-tight font-semibold">
          {copy.brand.headline}
        </p>
        <ul className="m-0 mt-2 flex list-none flex-col gap-2.5 p-0">
          {copy.brand.perks.map((perk) => (
            <li key={perk} className="flex items-center gap-2.5 text-[15px] font-medium">
              <Icon name="check" size={16} bold className="text-brand-foreground" />
              {perk}
            </li>
          ))}
        </ul>
      </div>
      <p className="text-muted-foreground m-0 text-xs">{copy.brand.footer}</p>
    </section>
  );
}

interface Props {
  children: React.ReactNode;
  /** Shows the logo above the heading (login), for screens below the split layout. */
  logo?: boolean;
  /** Back arrow target; omit on the entry screen. */
  backHref?: string;
  /** Vertically centre the form (confirmation screens) instead of top-aligning it. */
  centered?: boolean;
}

/**
 * Shared frame for the signed-out screens: brand panel + form on desktop, a single centred
 * column on tablets, full-bleed on phones.
 */
export function AuthFrame({ children, logo, backHref, centered }: Props) {
  return (
    <div className="flex min-h-dvh flex-wrap">
      <BrandPanel />
      <main
        className={`flex min-w-0 flex-1 basis-[360px] justify-center px-5 pt-3 pb-6 md:pt-16 lg:py-0 ${centered ? 'items-center md:pt-0' : 'lg:items-center'}`}
      >
        <div className="flex w-full max-w-[360px] flex-col gap-3.5">
          {backHref && (
            <Link
              href={backHref}
              aria-label={copy.back}
              className="focus-visible:outline-focus -ml-2 flex size-11 items-center justify-center rounded-xl focus-visible:outline-2"
            >
              <Icon name="back" />
            </Link>
          )}
          {logo && (
            <div className="pt-1 lg:hidden">
              <Logo />
            </div>
          )}
          {children}
        </div>
      </main>
    </div>
  );
}

export function AuthHeading({ title, body }: { title: string; body?: React.ReactNode }) {
  return (
    <header>
      <h1 className="m-0 text-2xl leading-tight font-semibold">{title}</h1>
      {body && <p className="text-muted-foreground mt-1.5 mb-0 text-sm leading-normal">{body}</p>}
    </header>
  );
}

/** Round icon badge used by the confirmation screens (mail, check, clock…). */
export function Badge({
  children,
  tone = 'brand',
}: {
  children: React.ReactNode;
  tone?: 'brand' | 'warn' | 'danger';
}) {
  const colour = {
    brand: 'bg-brand-subtle text-brand-foreground',
    warn: 'bg-warning-bg text-warning',
    danger: 'bg-error-bg text-error',
  }[tone];
  return (
    <span className={`mx-auto flex size-[72px] items-center justify-center rounded-full ${colour}`}>
      {children}
    </span>
  );
}

export const linkClass =
  'text-brand-foreground focus-visible:outline-focus inline-flex min-h-11 items-center font-semibold underline focus-visible:outline-2';
