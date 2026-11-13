import { CardGridSection, InfoPanel, PageHero, RepositoryVisual } from '@/features/platform/website';
import { REPOSITORY } from './content/pages';

export default function RepositoryPage() {
  return (
    <>
      <PageHero content={REPOSITORY.hero} visual={<RepositoryVisual caption={REPOSITORY.visualCaption} />} />
      <CardGridSection title="Searchable metadata, controlled visibility." items={REPOSITORY.metadata} />
      <InfoPanel {...REPOSITORY.panel} />
      <CardGridSection title="Archival integrity stays intact." items={REPOSITORY.integrity} columns={2} />
    </>
  );
}
