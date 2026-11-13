import { Link } from 'react-router-dom';
import { Icon } from '@/shared/components/icons';
import { StatusBadge } from '@/shared/components/ui';
import type { Chip, WebsiteLink } from '@/features/platform/website/types';
import { Container } from '../common/Container';
import { Reveal } from '../common/Reveal';

export interface BoundariesBannerProps {
  title: string;
  text: string;
  chips: Chip[];
  link: WebsiteLink;
}

/** Dark navy banner about keeping each institution's data separate. */
export function BoundariesBanner({ title, text, chips, link }: BoundariesBannerProps) {
  return (
    <section className="py-12 sm:py-16">
      <Container>
        <Reveal className="relative overflow-hidden rounded-lg bg-brand-navy p-6 text-on-dark sm:p-10 dark:border dark:border-border">
          <div aria-hidden="true" className="absolute -top-20 -right-20 size-64 rounded-full bg-accent/10" />
          <div className="relative flex flex-col gap-4">
            <h2 className="text-section font-semibold text-on-dark sm:text-page-title-sm">{title}</h2>
            <p className="max-w-2xl text-body text-on-dark/70">{text}</p>
            <div className="flex flex-wrap gap-2">
              {chips.map((chip) => (
                <StatusBadge key={chip.label} tone={chip.tone}>
                  {chip.label}
                </StatusBadge>
              ))}
            </div>
            <Link
              to={link.to}
              className="group mt-2 inline-flex w-fit items-center gap-1.5 text-body font-medium text-on-dark transition-colors hover:text-accent"
            >
              {link.label}
              <Icon name="arrowRight" size="sm" className="transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
