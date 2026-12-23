import { AboutIntro, ContactSection, MissionCard, PageHero } from '@/features/platform/website';
import { ABOUT } from './content/pages';

export default function AboutPage() {
  return (
    <>
      <PageHero overlap content={ABOUT.hero} visual={<MissionCard {...ABOUT.mission} />} />
      <AboutIntro why={ABOUT.why} goal={ABOUT.goal} />
      <ContactSection {...ABOUT.contact} />
    </>
  );
}
