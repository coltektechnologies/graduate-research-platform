import type { FeatureItem } from '@/features/platform/website/types';
import { Container } from '../common/Container';
import { FeatureCard } from '../common/FeatureCard';
import { Reveal } from '../common/Reveal';
import { SectionHeading } from '../common/SectionHeading';

/** Three numbered outcome cards with a coloured left edge. */
export function OutcomesSection({ title, items }: { title: string; items: FeatureItem[] }) {
  return (
    <section className="py-12 sm:py-16">
      <Container className="flex flex-col gap-8">
        <Reveal>
          <SectionHeading title={title} />
        </Reveal>
        <div className="grid gap-4 sm:gap-5 md:grid-cols-3">
          {items.map((item, index) => (
            <Reveal key={item.title} delay={index * 90}>
              <FeatureCard item={item} number={index + 1} accent={index === 1 ? 'teal' : 'blue'} />
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
