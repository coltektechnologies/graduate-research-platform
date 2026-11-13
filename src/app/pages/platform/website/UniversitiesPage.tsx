import { CardGridSection, CtaCard, HubVisual, InfoPanel, PageHero } from '@/features/platform/website';
import { UNIVERSITIES } from './content/pages';

export default function UniversitiesPage() {
  return (
    <>
      <PageHero content={UNIVERSITIES.hero} visual={<HubVisual {...UNIVERSITIES.hub} />} />
      <CardGridSection title="What changes for the institution" items={UNIVERSITIES.features} />
      <InfoPanel {...UNIVERSITIES.panel} />
      <CtaCard content={UNIVERSITIES.cta} />
    </>
  );
}
