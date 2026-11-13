import { CardGridSection, CtaCard, IconNetwork, InfoPanel, PageHero } from '@/features/platform/website';
import { PRODUCT } from './content/pages';

export default function ProductPage() {
  return (
    <>
      <PageHero content={PRODUCT.hero} visual={<IconNetwork nodes={PRODUCT.network} />} />
      <CardGridSection title="Everything a research case needs" items={PRODUCT.features} columns={2} numbered />
      <InfoPanel {...PRODUCT.panel} />
      <CtaCard content={PRODUCT.cta} />
    </>
  );
}
