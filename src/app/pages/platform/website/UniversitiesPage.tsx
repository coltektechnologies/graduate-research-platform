import { MotionConfig } from 'motion/react';
import { ActionLink, ControlHubSection, ControlSection, CtaBand, FeatureList, OverviewWindow, PageHero } from '@/features/platform/website/pages';
import { UNIVERSITIES } from './content/pages';

export default function UniversitiesPage() {
  return (
    <MotionConfig reducedMotion="user">
      <PageHero
        content={UNIVERSITIES.hero}
        actions={<ActionLink link={UNIVERSITIES.cta.action} />}
        visual={<OverviewWindow {...UNIVERSITIES.overview} />}
      />
      <ControlHubSection {...UNIVERSITIES.hub} />
      <FeatureList {...UNIVERSITIES.features} />
      <ControlSection {...UNIVERSITIES.control} />
      <CtaBand content={UNIVERSITIES.cta} />
    </MotionConfig>
  );
}
