import { cn } from '@/lib/utils/cn';

/**
 * A decision screen laid over the app shell (no tab bar on phones): full-bleed on phones, a card on a dimmed backdrop from tablets up.
 * `main` carries the heading's landmark; callers render the <h1> inside.
 */
export function ModalPage({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className="bg-background md:bg-muted animate-fade-in fixed inset-0 z-40 flex overflow-y-auto md:items-center md:justify-center md:p-6">
      <main
        className={cn(
          'bg-background md:max-w-form md:shadow-4 flex w-full flex-col gap-4 p-4 sm:p-6 md:m-auto md:rounded-2xl md:p-6',
          className,
        )}
      >
        {children}
      </main>
    </div>
  );
}
