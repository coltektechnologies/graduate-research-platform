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
  title?: string;
  text?: string;
  items: FeatureItem[];
  columns?: keyof typeof COLUMNS;
  numbered?: boolean;
  /** Title-only cards. */
  compact?: boolean;
  /** Pulls the grid up over the hero above it. */
  overlap?: boolean;
  /** Phones show only the card titles. */
  titlesOnMobile?: boolean;
  /** Leaves the section out on phones. */
  hideOnMobile?: boolean;
}

/** Optional section heading followed by a responsive grid of cards. */
export function CardGridSection({
  title,
  text,
  items,
  columns = 3,
  numbered = false,
  compact = false,
  overlap = false,
  titlesOnMobile = false,
  hideOnMobile = false,
}: CardGridSectionProps) {
  return (
    <section className={cn('relative py-10 sm:py-14', overlap && '-mt-20 pt-0 sm:-mt-24 sm:pt-0', hideOnMobile && 'max-sm:hidden')}>
      <Container className="flex flex-col gap-6 sm:gap-8">
        {title && (
          <Reveal>
            <SectionHeading title={title} text={text} />
          </Reveal>
        )}
        <div className={cn('grid gap-3 sm:gap-5', COLUMNS[columns])}>
          {items.map((item, index) => (
            <Reveal key={item.title} delay={index * 70}>
              <FeatureCard
                item={item}
                compact={compact}
                hideTextOnMobile={titlesOnMobile}
                number={numbered ? index + 1 : undefined}
                className={overlap ? 'shadow-md' : undefined}
              />
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
