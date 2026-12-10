import { Suspense } from 'react';
import { ActionScreen } from '@/features/auth/components/action-screen';

// useSearchParams needs a Suspense boundary under static export.
export default function Page() {
  return (
    <Suspense>
      <ActionScreen />
    </Suspense>
  );
}
