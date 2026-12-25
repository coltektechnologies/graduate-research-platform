import { MotionConfig } from 'motion/react';
import { CtaBand, JourneyIcons, PageHero, QuestionsBand, StageTable } from '@/features/platform/website/pages';
import { HOW_IT_WORKS } from './content/pages';

export default function HowItWorksPage() {
  return (
    <MotionConfig reducedMotion="user">
      <PageHero content={HOW_IT_WORKS.hero} visual={<JourneyIcons {...HOW_IT_WORKS.journey} />} />
      <StageTable {...HOW_IT_WORKS.table} />
      <QuestionsBand {...HOW_IT_WORKS.rule} />
      <CtaBand content={HOW_IT_WORKS.cta} tone="plain" />
    </MotionConfig>
  );
}
