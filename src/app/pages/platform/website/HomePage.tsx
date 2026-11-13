import {
  ArchiveFlowSection,
  BoundariesBanner,
  HomeHero,
  OutcomesSection,
  RolesSection,
} from '@/features/platform/website';
import {
  HOME_ACTIONS,
  HOME_ARCHIVE_FLOW,
  HOME_BOUNDARIES,
  HOME_HERO,
  HOME_HIGHLIGHTS,
  HOME_JOURNEY,
  HOME_OUTCOMES,
  HOME_ROLES,
} from './content/home';

/** Home page: arranges the sections in order. */
export default function HomePage() {
  return (
    <>
      <HomeHero
        content={HOME_HERO}
        primaryAction={HOME_ACTIONS.primary}
        secondaryAction={HOME_ACTIONS.secondary}
        journey={HOME_JOURNEY}
        highlights={HOME_HIGHLIGHTS}
      />
      <OutcomesSection title={HOME_OUTCOMES.title} items={HOME_OUTCOMES.items} />
      <ArchiveFlowSection {...HOME_ARCHIVE_FLOW} />
      <RolesSection title={HOME_ROLES.title} items={HOME_ROLES.items} />
      <BoundariesBanner {...HOME_BOUNDARIES} />
    </>
  );
}
