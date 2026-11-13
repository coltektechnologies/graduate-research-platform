import { CtaCard, JourneyStrip, PageHero, StageTimeline } from '@/features/platform/website';
import { HOW_IT_WORKS } from './content/pages';

export default function HowItWorksPage() {
  return (
    <>
      <PageHero content={HOW_IT_WORKS.hero} visual={<JourneyStrip {...HOW_IT_WORKS.strip} />} />
      <StageTimeline stages={HOW_IT_WORKS.stages} />
      <CtaCard content={HOW_IT_WORKS.cta} />
    </>
  );
}
