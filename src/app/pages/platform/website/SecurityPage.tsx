import { MotionConfig } from 'motion/react';
import { AccessSteps, CtaBand, IconCardGrid, PageHero, RevealSection, SectionIntro, ShieldVisual } from '@/features/platform/website/pages';
import { SECURITY } from './content/pages';

export default function SecurityPage() {
  return (
    <MotionConfig reducedMotion="user">
      <PageHero content={SECURITY.hero} visual={<ShieldVisual boxes={SECURITY.shield} />} />
      <RevealSection className="flex flex-col gap-10">
        <SectionIntro {...SECURITY.principlesIntro} />
        <IconCardGrid items={SECURITY.principles} />
      </RevealSection>
      <AccessSteps {...SECURITY.access} />
      <CtaBand content={SECURITY.cta} tone="navy" />
    </MotionConfig>
  );
}
