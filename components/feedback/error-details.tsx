'use client';
import { useId, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { vi } from '@/lib/copy/vi';
import { cn } from '@/lib/utils/cn';
import { showToast } from '@/stores/toast.store';

const copy = vi.errorDetails;

/** Collapsed technical details of a failure, with a button to copy them for a developer. */
export function ErrorDetails({ report }: { report: string }) {
  const [open, setOpen] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);
  const panelId = useId();
  const text = useRef<HTMLPreElement>(null);

  const copyReport = async () => {
    try {
      await navigator.clipboard.writeText(report);
      setCopyFailed(false);
      showToast({ tone: 'success', message: copy.copied });
    } catch {
      // Blocked or unavailable clipboard: select the text so it can be copied by hand.
      setCopyFailed(true);
      if (text.current) window.getSelection()?.selectAllChildren(text.current);
    }
  };

  return (
    <div>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
        className="focus-visible:outline-focus text-label flex min-h-11 cursor-pointer items-center gap-1 underline focus-visible:outline-2"
      >
        {open ? copy.hide : copy.show}
        <Icon name="chevronDown" size={16} className={cn(open && 'rotate-180')} />
      </button>
      <div id={panelId} hidden={!open} className="flex flex-col items-start gap-2">
        <pre
          ref={text}
          tabIndex={0}
          aria-label={copy.label}
          className="border-border bg-surface text-foreground text-caption focus-visible:outline-focus m-0 max-h-48 w-full overflow-y-auto rounded-md border p-3 wrap-anywhere whitespace-pre-wrap focus-visible:outline-2"
        >
          {report}
        </pre>
        <Button variant="secondary" onClick={() => void copyReport()}>
          <Icon name="copy" size={16} className="mr-2" />
          {copy.copy}
        </Button>
        {copyFailed && <p className="text-caption m-0">{copy.copyFailed}</p>}
      </div>
    </div>
  );
}
