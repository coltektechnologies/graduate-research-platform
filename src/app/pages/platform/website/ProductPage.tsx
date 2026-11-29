import { CardGridSection, CtaCard, HandoffSection, PageHero, PeopleFlow } from '@/features/platform/website';
import { PRODUCT } from './content/pages';

export default function ProductPage() {
  return (
    <>
      <PageHero overlap content={PRODUCT.hero} visual={<PeopleFlow labels={PRODUCT.people} />} />
      <CardGridSection overlap items={PRODUCT.features} columns={2} numbered />
      <HandoffSection {...PRODUCT.handoff} />
      <CtaCard content={PRODUCT.cta} />
    </>
  );
}
