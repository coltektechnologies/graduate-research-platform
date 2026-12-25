import { MotionConfig } from 'motion/react';
import { ActionLink, CtaBand, HandoffSection, IconCardGrid, PageHero, PeopleFlow, RevealSection, SectionIntro } from '@/features/platform/website/pages';
import { PRODUCT } from './content/pages';

export default function ProductPage() {
  return (
    <MotionConfig reducedMotion="user">
      <PageHero
        content={PRODUCT.hero}
        actions={
          <>
            <ActionLink link={PRODUCT.actions.primary} />
            <ActionLink link={PRODUCT.actions.secondary} look="secondary" />
          </>
        }
        visual={<PeopleFlow {...PRODUCT.flow} />}
      />
      <RevealSection className="flex flex-col gap-10">
        <SectionIntro {...PRODUCT.featuresIntro} />
        <IconCardGrid items={PRODUCT.features} />
      </RevealSection>
      <HandoffSection {...PRODUCT.handoff} />
      <CtaBand content={PRODUCT.cta} />
    </MotionConfig>
  );
}
