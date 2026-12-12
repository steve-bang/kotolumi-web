import Link from 'next/link';
import { Icon } from '@/components/ui/icon';
import { vi } from '@/lib/copy/vi';
import { ROUTES } from '@/lib/routes';

/** Full-screen page for one situation, like a lesson: no tab bar, one column. */
export function FocusPage({ children }: { children: React.ReactNode }) {
  return (
    <div className="max-w-reading mx-auto flex min-h-dvh w-full flex-col">
      <main className="flex flex-1 flex-col gap-4 px-4 pt-3 pb-4 sm:px-6 md:pt-10">{children}</main>
    </div>
  );
}

export function SituationHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <header className="flex items-center gap-2">
      <Link
        href={ROUTES.realLife}
        aria-label={vi.common.back}
        className="focus-visible:outline-focus -ml-2 flex size-11 items-center justify-center rounded-md focus-visible:outline-2"
      >
        <Icon name="back" />
      </Link>
      <div>
        <h1 className="text-h4 m-0">{title}</h1>
        <div className="text-muted-foreground text-caption mt-0.5">{subtitle}</div>
      </div>
    </header>
  );
}

/** Small caps line above the prompt ("NHIỆM VỤ") and the prompt itself. */
export function Prompt({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <>
      <div className="text-brand-foreground text-overline">{label}</div>
      <h2 className="text-h5 m-0">{children}</h2>
    </>
  );
}

export function Tip({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="bg-achievement-bg text-achievement-text text-body-sm rounded-lg px-4 py-3">
      <strong>{label}</strong> {children}
    </div>
  );
}
