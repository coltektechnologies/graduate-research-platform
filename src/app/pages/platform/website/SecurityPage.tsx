import { CardGridSection, CtaCard, InfoPanel, PageHero, ShieldVisual } from '@/features/platform/website';
import { SECURITY } from './content/pages';

export default function SecurityPage() {
  return (
    <>
      <PageHero content={SECURITY.hero} visual={<ShieldVisual boxes={SECURITY.shield} />} />
      <CardGridSection title="Security principles" items={SECURITY.principles} columns={2} numbered titlesOnMobile />
      <InfoPanel {...SECURITY.panel} stackSteps />
      <CtaCard content={SECURITY.cta} />
    </>
  );
}
