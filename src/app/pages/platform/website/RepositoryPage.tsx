import { MotionConfig } from 'motion/react';
import { ChecklistSection, DiscoverVisual, IntegrityGrid, PageHero, PolicySteps } from '@/features/platform/website/pages';
import { REPOSITORY } from './content/pages';

export default function RepositoryPage() {
  return (
    <MotionConfig reducedMotion="user">
      <PageHero content={REPOSITORY.hero} visual={<DiscoverVisual {...REPOSITORY.visual} />} />
      <ChecklistSection {...REPOSITORY.metadata} />
      <PolicySteps {...REPOSITORY.policy} />
      <IntegrityGrid {...REPOSITORY.integrity} />
    </MotionConfig>
  );
}
