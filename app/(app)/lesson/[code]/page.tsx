import { GuestPrompt } from '@/features/auth/components/guest-prompt';
import { LessonScreen } from '@/features/lesson/components/lesson-screen';
import { listLessonCodes } from '@/lib/content/source';

// Static export: every lesson in content/ becomes a page at build time.
export function generateStaticParams() {
  return listLessonCodes().map((code) => ({ code }));
}

export default async function LessonPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  return <LessonScreen code={code} afterComplete={<GuestPrompt />} />;
}
