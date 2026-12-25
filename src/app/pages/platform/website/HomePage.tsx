import { MotionConfig } from 'motion/react';
import {
  HomeCta,
  HomeHero,
  OutcomesSection,
  RolesSection,
  SecurityBand,
  StepsSection,
} from '@/features/platform/website/home';
import {
  HOME_ACTIONS,
  HOME_CTA,
  HOME_HERO,
  HOME_HIGHLIGHTS,
  HOME_JOURNEY,
  HOME_OUTCOMES,
  HOME_ROLES,
  HOME_SECURITY,
  HOME_STEPS,
} from './content/home';

/** Home page: arranges the sections in order. Animations follow the visitor's reduce-motion setting. */
export default function HomePage() {
  return (
    <MotionConfig reducedMotion="user">
      <HomeHero
        content={HOME_HERO}
        primaryAction={HOME_ACTIONS.primary}
        secondaryAction={HOME_ACTIONS.secondary}
        journey={HOME_JOURNEY}
        highlights={HOME_HIGHLIGHTS}
      />
      <StepsSection {...HOME_STEPS} />
      <RolesSection {...HOME_ROLES} />
      <OutcomesSection items={HOME_OUTCOMES} />
      <SecurityBand {...HOME_SECURITY} />
      <HomeCta {...HOME_CTA} primaryAction={HOME_ACTIONS.primary} secondaryAction={HOME_ACTIONS.secondary} />
    </MotionConfig>
  );
}
