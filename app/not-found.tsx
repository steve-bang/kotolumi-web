import type { Metadata } from 'next';
import { ButtonLink } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { vi } from '@/lib/copy/vi';
import { ROUTES } from '@/lib/routes';

const copy = vi.notFoundPage;

export const metadata: Metadata = { title: vi.seo.notFoundTitle };

export default function NotFound() {
  return (
    <main className="max-w-form mx-auto flex min-h-dvh w-full flex-col gap-3 px-4 pt-5 pb-4">
      <div className="flex-1" />
      <div className="flex flex-col items-center gap-3 text-center">
        <div className="bg-brand-subtle text-brand-foreground flex size-20 items-center justify-center rounded-full">
          <Icon name="search" size={32} />
        </div>
        <h1 className="text-h1 m-0">{copy.title}</h1>
        <p className="text-muted-foreground text-body-sm m-0 max-w-[320px]">{copy.body}</p>
      </div>
      <div className="flex-1" />
      <ButtonLink href={ROUTES.home} size="lg">
        {copy.home}
      </ButtonLink>
      <ButtonLink href={ROUTES.roadmap} variant="secondary" size="lg">
        {copy.roadmap}
      </ButtonLink>
    </main>
  );
}
