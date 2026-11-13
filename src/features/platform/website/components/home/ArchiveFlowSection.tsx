import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '@/shared/components/icons';
import { buttonClasses } from '@/shared/components/ui';
import { cn } from '@/shared/utils/cn';
import type { FlowStep, WebsiteLink } from '@/features/platform/website/types';
import { Container } from '../common/Container';
import { Reveal } from '../common/Reveal';

export interface ArchiveFlowSectionProps {
  title: string;
  text: string;
  steps: FlowStep[];
  action: WebsiteLink;
}

/** Blue panel showing the steps from supervision to archive. Click a step to read about it. */
export function ArchiveFlowSection({ title, text, steps, action }: ArchiveFlowSectionProps) {
  const [active, setActive] = useState(0);
  const activeStep = steps[active];

  return (
    <section className="py-6 sm:py-8">
      <Container>
        <Reveal className="flex flex-col gap-6 rounded-lg border border-primary/15 bg-primary-soft p-6 sm:p-8">
          <div className="flex flex-col gap-3">
            <h2 className="text-section font-semibold text-primary sm:text-page-title-sm">{title}</h2>
            <p className="max-w-3xl text-body text-fg-muted">{text}</p>
          </div>

          <ol className="relative grid grid-cols-1 gap-2 min-[480px]:grid-cols-2 md:grid-cols-5 md:gap-3">
            <svg aria-hidden="true" className="absolute top-1/2 left-0 hidden h-1 w-full -translate-y-1/2 md:block">
              <line x1="0" y1="2" x2="100%" y2="2" stroke="var(--color-primary)" strokeWidth="2" strokeDasharray="4 12" className="animate-flow opacity-40" />
            </svg>
            {steps.map((step, index) => (
              <li key={step.label} className="relative">
                <button
                  type="button"
                  onClick={() => setActive(index)}
                  aria-pressed={index === active}
                  className={cn(
                    'flex w-full cursor-pointer items-center gap-2.5 rounded-sm border px-3 py-2.5 text-left text-caption font-medium',
                    'transition-[transform,background-color,border-color,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-sm',
                    index === active
                      ? 'border-primary bg-primary text-primary-fg'
                      : 'border-border bg-surface text-fg hover:border-primary/40',
                  )}
                >
                  <span
                    className={cn(
                      'inline-flex size-6 shrink-0 items-center justify-center rounded-full text-micro font-semibold',
                      index === active ? 'bg-surface text-primary' : 'bg-surface-muted text-fg-muted',
                    )}
                  >
                    {index + 1}
                  </span>
                  {step.label}
                </button>
              </li>
            ))}
          </ol>

          {activeStep && (
            <p key={activeStep.label} aria-live="polite" className="animate-fade-in text-body text-fg">
              <span className="font-semibold">{activeStep.label}: </span>
              <span className="text-fg-muted">{activeStep.text}</span>
            </p>
          )}

          <Link to={action.to} className={buttonClasses({ variant: 'secondary', className: 'group w-fit' })}>
            {action.label}
            <Icon name="arrowRight" size="sm" className="transition-transform group-hover:translate-x-1" />
          </Link>
        </Reveal>
      </Container>
    </section>
  );
}
