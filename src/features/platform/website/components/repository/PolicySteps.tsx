import { motion } from 'motion/react';
import { cn } from '@/shared/utils/cn';
import type { SectionIntroContent, ToneStep } from '@/features/platform/website/types';
import { RevealSection } from '../common/RevealSection';
import { SectionIntro } from '../common/SectionIntro';
import { TONE_SOLID } from '../common/tones';
import { fadeUp } from '../motion/presets';

const CARD: Record<ToneStep['tone'], string> = {
  blue: 'bg-info-soft',
  teal: 'bg-accent-soft',
  violet: 'bg-violet-soft',
  amber: 'bg-warning-soft',
  green: 'bg-success-soft',
  slate: 'bg-neutral-soft',
};

/** Steps in order, each a tinted card with a coloured bar. */
export function PolicySteps({ intro, steps }: { intro: SectionIntroContent; steps: ToneStep[] }) {
  return (
    <RevealSection tone="surface" className="flex flex-col gap-10">
      <SectionIntro {...intro} className="max-w-3xl" />
      <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((step) => (
          <motion.li key={step.label} variants={fadeUp} className={cn('flex flex-col gap-3 rounded-lg p-6', CARD[step.tone])}>
            <span aria-hidden="true" className={cn('h-1 rounded-pill', TONE_SOLID[step.tone])} />
            <span className="text-lg font-semibold text-fg">{step.label}</span>
            <span className="type-body text-fg-muted">{step.text}</span>
          </motion.li>
        ))}
      </ol>
    </RevealSection>
  );
}
