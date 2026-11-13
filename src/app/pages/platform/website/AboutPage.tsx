import { AboutIntro, ContactSection, JourneyStrip, PageHero } from '@/features/platform/website';
import { ABOUT } from './content/pages';

export default function AboutPage() {
  return (
    <>
      <PageHero content={ABOUT.hero} visual={<JourneyStrip {...ABOUT.strip} dark />} />
      <AboutIntro why={ABOUT.why} goal={ABOUT.goal} />
      <ContactSection {...ABOUT.contact} />
    </>
  );
}
