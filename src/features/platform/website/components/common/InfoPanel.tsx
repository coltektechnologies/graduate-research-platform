import type { ReactNode } from 'react';
import { StatusBadge } from '@/shared/components/ui';
import { cn } from '@/shared/utils/cn';
import type { Chip, StepPill } from '@/features/platform/website/types';
import { Container } from './Container';
import { Reveal } from './Reveal';
import { StepPills } from './StepPills';

export interface InfoPanelProps {
  title: string;
  text: string;
  /** Coloured badges under the text. */
  chips?: Chip[];
  /** White pills shown at the bottom right. */
  steps?: StepPill[];
  /** Content shown on the right; left out on phones. */
  aside?: ReactNode;
  /** Steps sit one per row on phones. */
  stackSteps?: boolean;
}

/** Light blue panel used to explain one important idea. */
export function InfoPanel({ title, text, chips, steps, aside, stackSteps = false }: InfoPanelProps) {
  return (
    <section className="py-6 sm:py-8">
      <Container>
        <Reveal
          className={cn(
            'grid gap-6 rounded-lg border border-primary/15 bg-primary-soft p-6 sm:p-8',
            aside && 'lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:items-center lg:gap-8',
          )}
        >
          <div className="flex flex-col gap-3">
            <h2 className="type-section text-primary">{title}</h2>
            <p className="max-w-3xl type-body text-fg-muted">{text}</p>
            {chips && (
              <div className="mt-3 flex flex-wrap gap-2">
                {chips.map((chip) => (
                  <StatusBadge key={chip.label} tone={chip.tone}>
                    {chip.label}
                  </StatusBadge>
                ))}
              </div>
            )}
            {steps && <StepPills items={steps} stackOnMobile={stackSteps} className="mt-4 sm:self-end" />}
          </div>
          {aside && <div className="hidden md:block">{aside}</div>}
        </Reveal>
      </Container>
    </section>
  );
}
