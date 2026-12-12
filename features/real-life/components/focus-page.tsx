import Link from 'next/link';
import { Icon } from '@/components/ui/icon';
import { vi } from '@/lib/copy/vi';
import { ROUTES } from '@/lib/routes';

/** Full-screen page for one situation, like a lesson: no tab bar, one column. */
export function FocusPage({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[560px] flex-col">
      <main className="flex flex-1 flex-col gap-3.5 px-4 pt-3 pb-4 md:px-6 md:pt-10">
        {children}
      </main>
    </div>
  );
}

export function SituationHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <header className="flex items-center gap-2">
      <Link
        href={ROUTES.realLife}
        aria-label={vi.common.back}
        className="focus-visible:outline-focus -ml-2 flex size-11 items-center justify-center rounded-xl focus-visible:outline-2"
      >
        <Icon name="back" />
      </Link>
      <div>
        <h1 className="m-0 text-xl font-semibold">{title}</h1>
        <div className="text-muted-foreground mt-0.5 text-xs">{subtitle}</div>
      </div>
    </header>
  );
}

/** Small caps line above the prompt ("NHIỆM VỤ") and the prompt itself. */
export function Prompt({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <>
      <div className="text-brand-foreground text-[11px] font-semibold tracking-[0.08em]">
        {label}
      </div>
      <h2 className="m-0 text-lg leading-[1.4] font-semibold">{children}</h2>
    </>
  );
}

export function Tip({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="bg-achievement-bg text-achievement-text rounded-[14px] px-3.5 py-3 text-[13px] leading-normal">
      <strong>{label}</strong> {children}
    </div>
  );
}
