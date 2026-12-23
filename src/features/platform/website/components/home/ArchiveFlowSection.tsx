import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { buttonClasses } from '@/shared/components/ui';
import type { StepPill, WebsiteLink } from '@/features/platform/website/types';
import { Container } from '../common/Container';
import { Reveal } from '../common/Reveal';
import { StepPills } from '../common/StepPills';

export interface ArchiveFlowSectionProps {
  title: string;
  text: string;
  steps: StepPill[];
  action: WebsiteLink;
}

/** Time each step stays highlighted, in milliseconds. */
const STEP_INTERVAL = 2200;

/** Blue panel showing the steps from supervision to archive; the highlight moves along them. */
export function ArchiveFlowSection({ title, text, steps, action }: ArchiveFlowSectionProps) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => setActive((current) => (current + 1) % steps.length), STEP_INTERVAL);
    return () => window.clearInterval(timer);
  }, [steps.length]);

  return (
    <section className="py-6 sm:py-8">
      <Container>
        <Reveal className="flex flex-col gap-6 rounded-lg border border-primary/15 bg-primary-soft p-6 sm:p-8">
          <div className="flex flex-col gap-3">
            <h2 className="type-section text-primary">{title}</h2>
            <p className="max-w-4xl type-body text-fg-muted">{text}</p>
          </div>
          <div className="flex flex-col-reverse gap-5 lg:flex-row lg:items-center lg:justify-between">
            <Link to={action.to} className={buttonClasses({ variant: 'secondary', className: 'w-fit transition-transform hover:-translate-y-0.5' })}>
              {action.label}
            </Link>
            <StepPills items={steps} numbered active={active} />
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
