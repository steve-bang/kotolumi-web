import type { Metadata } from 'next';
import { SessionGate } from '@/features/auth/session-gate';

// Learner pages are private to the device: never indexed, links never followed.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return <SessionGate>{children}</SessionGate>;
}
