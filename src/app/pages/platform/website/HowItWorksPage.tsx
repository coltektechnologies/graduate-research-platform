import { DarkBanner, JourneyIcons, PageHero, StageTimeline } from '@/features/platform/website';
import { HOW_IT_WORKS } from './content/pages';

export default function HowItWorksPage() {
  return (
    <>
      <PageHero overlap content={HOW_IT_WORKS.hero} visual={<JourneyIcons {...HOW_IT_WORKS.journey} />} />
      <StageTimeline stages={HOW_IT_WORKS.stages} ownerNote={HOW_IT_WORKS.ownerNote} externalIndex={HOW_IT_WORKS.externalIndex} />
      <DarkBanner {...HOW_IT_WORKS.rule} />
    </>
  );
}
