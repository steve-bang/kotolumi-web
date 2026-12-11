'use client';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

/** Sends the visitor elsewhere. A static export has no server redirect, so it happens here. */
export function ClientRedirect({ to }: { to: string }) {
  const router = useRouter();
  useEffect(() => {
    router.replace(to);
  }, [router, to]);
  return null;
}
