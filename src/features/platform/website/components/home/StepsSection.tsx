import { motion } from 'motion/react';
import { cn } from '@/shared/utils/cn';
import type { HomeStep } from '@/features/platform/website/types';
import { Container } from '../common/Container';
import { fadeUp, group, onceInView } from '../motion/presets';
import { SectionIntro } from '../common/SectionIntro';

export interface StepsSectionProps {
  eyebrow: string;
  title: string;
  text: string;
  steps: HomeStep[];
}

/** The six stages a thesis passes through, shown in order. */
export function StepsSection({ eyebrow, title, text, steps }: StepsSectionProps) {
  return (
    <section className="bg-surface py-16 sm:py-24">
      <Container>
        <motion.div {...onceInView} variants={group(0.08)} className="flex flex-col gap-12">
          <SectionIntro eyebrow={eyebrow} title={title} text={text} />
          <ol className="grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            {steps.map((step) => (
              <motion.li key={step.step} variants={fadeUp} className="flex flex-col gap-2">
                <span aria-hidden="true" className={cn('mb-2 h-1 rounded-pill', step.early ? 'bg-accent' : 'bg-primary')} />
                <span className="type-caption font-semibold text-fg-subtle">{step.step}</span>
                <h3 className="type-card-heading text-fg">{step.title}</h3>
                <p className="type-body text-fg-muted">{step.text}</p>
              </motion.li>
            ))}
          </ol>
        </motion.div>
      </Container>
    </section>
  );
}
