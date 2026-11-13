import { Link } from 'react-router-dom';
import { Icon } from '@/shared/components/icons';
import { buttonClasses } from '@/shared/components/ui';
import type { CtaContent } from '@/features/platform/website/types';
import { Container } from './Container';
import { Reveal } from './Reveal';

/** Closing call to action at the bottom of a page. */
export function CtaCard({ content }: { content: CtaContent }) {
  return (
    <section className="py-12 sm:py-16">
      <Container>
        <Reveal className="flex flex-col items-start gap-4 rounded-lg border border-border bg-surface p-6 shadow-sm sm:p-8">
          <h2 className="text-section font-semibold text-fg sm:text-page-title-sm">{content.title}</h2>
          <p className="max-w-2xl text-body text-fg-muted">{content.text}</p>
          <Link to={content.action.to} className={buttonClasses({ variant: 'primary', size: 'lg', className: 'group mt-2' })}>
            {content.action.label}
            <Icon name="arrowRight" size="md" className="transition-transform group-hover:translate-x-1" />
          </Link>
        </Reveal>
      </Container>
    </section>
  );
}
