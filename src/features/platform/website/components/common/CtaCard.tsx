import { Link } from 'react-router-dom';
import { buttonClasses } from '@/shared/components/ui';
import type { CtaContent } from '@/features/platform/website/types';
import { Container } from './Container';
import { Reveal } from './Reveal';

/** Closing call to action at the bottom of a page. Phones show the button only. */
export function CtaCard({ content }: { content: CtaContent }) {
  return (
    <section className="py-10 sm:py-14">
      <Container>
        <Reveal className="flex flex-col items-start gap-3 sm:rounded-lg sm:border sm:border-border sm:bg-surface sm:p-8 sm:shadow-sm">
          <h2 className="hidden type-section text-fg sm:block">{content.title}</h2>
          <p className="hidden max-w-3xl type-body text-fg-muted sm:block">{content.text}</p>
          <Link
            to={content.action.to}
            className={buttonClasses({ variant: 'primary', size: 'lg', className: 'w-full transition-transform hover:-translate-y-0.5 sm:mt-4 sm:w-auto' })}
          >
            {content.action.label}
          </Link>
        </Reveal>
      </Container>
    </section>
  );
}
