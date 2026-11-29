import type { ReactNode } from 'react';
import { cn } from '@/shared/utils/cn';
import type { PageHeroContent } from '@/features/platform/website/types';
import { Container } from './Container';
import { Eyebrow } from './Eyebrow';

export interface PageHeroProps {
  content: PageHeroContent;
  /** Illustration shown on the right (below the text on mobile). */
  visual?: ReactNode;
  actions?: ReactNode;
  /** Extra content under the hero, e.g. a highlights strip. */
  footer?: ReactNode;
  /** Adds space at the bottom so the next section can overlap the hero. */
  overlap?: boolean;
}

/** Top section of every website page: gradient background, text left, visual right. */
export function PageHero({ content, visual, actions, footer, overlap = false }: PageHeroProps) {
  return (
    <section className="relative overflow-hidden bg-hero">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 -right-28 size-72 animate-float rounded-full bg-accent/10 sm:size-96"
      />
      <Container className={cn('relative pt-8 pb-10 sm:pt-12 lg:pt-14', overlap ? 'pb-24 sm:pb-28' : 'lg:pb-16')}>
        <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-10">
          <div className="flex animate-slide-in flex-col items-start gap-5">
            <Eyebrow label={content.eyebrow} />
            <h1 className="type-hero text-fg">{content.title}</h1>
            <p className="max-w-xl type-lead text-fg-muted">{content.text}</p>
            {actions && <div className="mt-1 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">{actions}</div>}
          </div>
          {visual && <div className="min-w-0 animate-rise [animation-delay:120ms]">{visual}</div>}
        </div>
        {footer && <div className="mt-8">{footer}</div>}
      </Container>
    </section>
  );
}
