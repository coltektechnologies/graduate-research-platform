import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '@/shared/components/icons';
import { buttonClasses, StatusBadge } from '@/shared/components/ui';
import type { Chip, WebsiteLink } from '@/features/platform/website/types';
import { Container } from './Container';
import { Reveal } from './Reveal';

export interface InfoPanelProps {
  title: string;
  text: string;
  chips?: Chip[];
  action?: WebsiteLink;
  /** Optional content shown on the right on large screens. */
  aside?: ReactNode;
}

/** Light blue panel used to explain one important idea. */
export function InfoPanel({ title, text, chips, action, aside }: InfoPanelProps) {
  return (
    <section className="py-6 sm:py-8">
      <Container>
        <Reveal className="grid gap-8 rounded-lg border border-primary/15 bg-primary-soft p-6 sm:p-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
          <div className="flex flex-col gap-3">
            <h2 className="text-section font-semibold text-primary">{title}</h2>
            <p className="max-w-3xl text-body text-fg-muted">{text}</p>
            {chips && (
              <div className="mt-2 flex flex-wrap gap-2">
                {chips.map((chip) => (
                  <StatusBadge key={chip.label} tone={chip.tone}>
                    {chip.label}
                  </StatusBadge>
                ))}
              </div>
            )}
            {action && (
              <Link to={action.to} className={buttonClasses({ variant: 'secondary', className: 'group mt-2 w-fit' })}>
                {action.label}
                <Icon name="arrowRight" size="sm" className="transition-transform group-hover:translate-x-1" />
              </Link>
            )}
          </div>
          {aside}
        </Reveal>
      </Container>
    </section>
  );
}
