import { MotionConfig } from 'motion/react';
import { AboutIntro, ActionLink, ContactSection, MissionCard, PageHero } from '@/features/platform/website/pages';
import { ABOUT } from './content/pages';

export default function AboutPage() {
  return (
    <MotionConfig reducedMotion="user">
      <PageHero
        content={ABOUT.hero}
        actions={<ActionLink link={ABOUT.talk} />}
        visual={<MissionCard overline={ABOUT.mission.overline} statement={ABOUT.mission.statement} steps={[...ABOUT.mission.steps]} />}
      />
      <AboutIntro why={ABOUT.why} goal={ABOUT.goal} />
      <ContactSection {...ABOUT.contact} />
    </MotionConfig>
  );
}
