import { SituationScreen } from '@/features/real-life/components/situation-screen';
import { listRealLifeSituations } from '@/lib/content/source';
import { situationCodeFromSlug } from '@/lib/routes';

// Static export: every situation in content/real-life becomes a page at build time.
export function generateStaticParams() {
  return listRealLifeSituations();
}

export default async function Page({
  params,
}: {
  params: Promise<{ group: string; situation: string }>;
}) {
  const { group, situation } = await params;
  return <SituationScreen group={group} situation={situationCodeFromSlug(situation)} />;
}
