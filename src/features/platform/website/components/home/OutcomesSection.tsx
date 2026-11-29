import type { FeatureItem } from '@/features/platform/website/types';
import { Container } from '../common/Container';
import { FeatureCard, type FeatureCardProps } from '../common/FeatureCard';
import { Reveal } from '../common/Reveal';
import { SectionHeading } from '../common/SectionHeading';

const STYLES: Pick<FeatureCardProps, 'accent' | 'tint'>[] = [
  { accent: 'blue', tint: 'blue' },
  { accent: 'teal', tint: 'teal' },
  { accent: 'blue', tint: 'violet' },
];

/** Three numbered outcome cards with a coloured left edge and a soft tint. */
export function OutcomesSection({ title, items }: { title: string; items: FeatureItem[] }) {
  return (
    <section className="py-10 sm:py-14">
      <Container className="flex flex-col gap-8">
        <Reveal>
          <SectionHeading title={title} />
        </Reveal>
        <div className="grid gap-4 sm:gap-5 md:grid-cols-3">
          {items.map((item, index) => (
            <Reveal key={item.title} delay={index * 90}>
              <FeatureCard item={item} number={index + 1} {...STYLES[index % STYLES.length]} />
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
