import { ButtonLink } from '@/components/ui/button';
import { ROUTES } from '@/lib/routes';

// Placeholder until the Home screen (phase 2).
export default function Home() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="text-3xl font-bold">Kotolumi</h1>
      <p className="text-ink-muted">Học tiếng Nhật từ số 0 đến N5. Đang xây dựng.</p>
      <ButtonLink href={ROUTES.lesson('lesson.hira-k')}>Học thử: Hàng K</ButtonLink>
    </main>
  );
}
