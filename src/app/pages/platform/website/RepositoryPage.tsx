import { CardGridSection, DiscoverVisual, InfoPanel, PageHero, SearchPreview } from '@/features/platform/website';
import { REPOSITORY } from './content/pages';

export default function RepositoryPage() {
  return (
    <>
      <PageHero content={REPOSITORY.hero} visual={<DiscoverVisual {...REPOSITORY.visual} />} />
      <SearchPreview {...REPOSITORY.search} />
      <CardGridSection title="Searchable metadata, controlled visibility." items={REPOSITORY.metadata} compact />
      <InfoPanel {...REPOSITORY.panel} />
      <CardGridSection title="Archival integrity stays intact." items={REPOSITORY.integrity} columns={2} hideOnMobile />
    </>
  );
}
