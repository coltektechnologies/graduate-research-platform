import { CardGridSection, CtaCard, HubVisual, InfoPanel, PageHero } from '@/features/platform/website';
import { SECURITY } from './content/pages';

export default function SecurityPage() {
  return (
    <>
      <PageHero content={SECURITY.hero} visual={<HubVisual {...SECURITY.hub} dark />} />
      <CardGridSection title="Security principles" items={SECURITY.principles} columns={2} />
      <InfoPanel {...SECURITY.panel} />
      <CtaCard content={SECURITY.cta} />
    </>
  );
}
