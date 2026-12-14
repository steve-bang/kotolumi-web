import { GuestPrompt } from '@/features/auth/components/guest-prompt';
import { InAppPrompt } from '@/features/auth/components/in-app-prompt';
import { HomeScreen } from '@/features/home/components/home-screen';

export default function Page() {
  return (
    <>
      <HomeScreen />
      <GuestPrompt />
      <InAppPrompt />
    </>
  );
}
