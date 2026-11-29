import { CardGridSection, ControlPlane, CtaCard, HubPoints, InfoPanel, PageHero, QueuePreview } from '@/features/platform/website';
import { UNIVERSITIES } from './content/pages';

export default function UniversitiesPage() {
  return (
    <>
      <PageHero content={UNIVERSITIES.hero} visual={<HubPoints {...UNIVERSITIES.hub} />} />
      <QueuePreview {...UNIVERSITIES.queues} />
      <CardGridSection title="What changes for the institution" items={UNIVERSITIES.features} titlesOnMobile />
      <InfoPanel {...UNIVERSITIES.panel} aside={<ControlPlane {...UNIVERSITIES.controlPlane} />} />
      <CtaCard content={UNIVERSITIES.cta} />
    </>
  );
}
