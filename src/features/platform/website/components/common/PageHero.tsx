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
  /** Wraps the content in the rounded hero panel. */
  panel?: boolean;
  /** Extra content under the hero, e.g. a highlights strip. */
  footer?: ReactNode;
}

/** Top section of every website page: gradient background, text left, visual right. */
export function PageHero({ content, visual, actions, panel = false, footer }: PageHeroProps) {
  return (
    <section className="relative overflow-hidden bg-hero">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 size-72 rounded-full bg-accent/10 sm:size-96"
      />
      <Container className="relative py-8 sm:py-12 lg:py-16">
        <div
          className={cn(
            'grid items-center gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-12',
            panel && 'rounded-xl border border-surface/70 bg-hero-panel p-5 shadow-sm sm:p-8 lg:p-12',
          )}
        >
          <div className="flex animate-slide-in flex-col items-start gap-5">
            <Eyebrow label={content.eyebrow} />
            <h1 className="text-display-sm font-bold tracking-tight text-fg sm:text-display xl:text-display-lg">
              {content.title}
            </h1>
            <p className="max-w-xl text-body-lg text-fg-muted">{content.text}</p>
            {actions && <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">{actions}</div>}
          </div>
          {visual && <div className="min-w-0 animate-fade-in">{visual}</div>}
        </div>
        {footer && <div className="mt-6">{footer}</div>}
      </Container>
    </section>
  );
}
