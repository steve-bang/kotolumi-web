'use client';
import { useEffect } from 'react';
import { Button, ButtonLink } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { vi } from '@/lib/copy/vi';
import { errorCode } from '@/lib/errors/error-code';
import { ROUTES } from '@/lib/routes';
import { showToast } from '@/stores/toast.store';

const copy = vi.serverError;

/** Shown when a page throws while rendering. The learner's progress is stored on the device, so it is not at risk. */
export default function AppError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  const code = errorCode(error);

  const copyCode = () => {
    navigator.clipboard
      ?.writeText(code)
      .then(() => showToast({ tone: 'success', message: vi.toast.codeCopied }))
      .catch(() => {}); // copying is a convenience; the code stays visible
  };

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col gap-3 px-4 pt-5 pb-4">
      <div className="flex-1" />
      <div className="flex flex-col items-center gap-3 text-center">
        <div className="bg-error-bg text-error flex size-20 items-center justify-center rounded-full">
          <Icon name="alert" size={32} />
        </div>
        <h1 className="m-0 text-2xl font-semibold">{copy.title}</h1>
        <p className="text-muted-foreground m-0 max-w-[320px] text-sm leading-relaxed">
          {copy.body}
        </p>
        <button
          type="button"
          onClick={copyCode}
          className="text-muted-foreground focus-visible:outline-focus m-0 min-h-11 max-w-[300px] cursor-pointer border-0 bg-transparent p-0 text-xs leading-normal focus-visible:outline-2"
        >
          {copy.codeHint(code)}
        </button>
      </div>
      <div className="flex-1" />
      <Button size="lg" onClick={() => retry()}>
        {vi.common.retry}
      </Button>
      <ButtonLink href={ROUTES.home} variant="secondary" size="lg">
        {copy.home}
      </ButtonLink>
    </main>
  );
}
