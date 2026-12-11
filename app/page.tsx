import type { Metadata } from 'next';
import { LandingScreen } from '@/features/onboarding/components/landing-screen';

export const metadata: Metadata = {
  title: 'Kotolumi – Học tiếng Nhật miễn phí từ số 0 đến N5',
  description:
    'Học tiếng Nhật miễn phí từ Hiragana đến N5, dành cho người Việt tự học. Học ngay, không cần đăng ký.',
};

/** Public landing page. It sits outside the session gate, so a visit never signs anyone in. */
export default function Page() {
  return <LandingScreen />;
}
