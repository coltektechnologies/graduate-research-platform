import { cn } from '@/shared/utils/cn';
import type { FeatureItem } from '@/features/platform/website/types';
import { Container } from './Container';
import { FeatureCard } from './FeatureCard';
import { Reveal } from './Reveal';
import { SectionHeading } from './SectionHeading';

const COLUMNS = {
  2: 'md:grid-cols-2',
  3: 'md:grid-cols-2 lg:grid-cols-3',
  4: 'sm:grid-cols-2 lg:grid-cols-4',
} as const;

export interface CardGridSectionProps {
  title: string;
  text?: string;
  items: FeatureItem[];
  columns?: keyof typeof COLUMNS;
  numbered?: boolean;
}

/** Section heading followed by a responsive grid of cards. */
export function CardGridSection({ title, text, items, columns = 3, numbered = false }: CardGridSectionProps) {
  return (
    <section className="py-12 sm:py-16">
      <Container className="flex flex-col gap-8">
        <Reveal>
          <SectionHeading title={title} text={text} />
        </Reveal>
        <div className={cn('grid gap-4 sm:gap-5', COLUMNS[columns])}>
          {items.map((item, index) => (
            <Reveal key={item.title} delay={index * 70}>
              <FeatureCard item={item} number={numbered ? index + 1 : undefined} />
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
