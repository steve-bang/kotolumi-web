import { InAppPrompt } from '@/features/auth/components/in-app-prompt';
import { LevelStep } from '@/features/onboarding/components/level-step';

export default function Page() {
  return (
    <>
      <LevelStep />
      <InAppPrompt />
    </>
  );
}
