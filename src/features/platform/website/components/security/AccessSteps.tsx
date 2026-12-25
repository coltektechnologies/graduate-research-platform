import { motion } from 'motion/react';
import { cn } from '@/shared/utils/cn';
import type { SectionIntroContent, ToneStep } from '@/features/platform/website/types';
import { RevealSection } from '../common/RevealSection';
import { SectionIntro } from '../common/SectionIntro';
import { TONE_SOLID } from '../common/tones';
import { fadeUp } from '../motion/presets';

/** Numbered steps in a row, each with a coloured number. */
export function AccessSteps({ intro, steps }: { intro: SectionIntroContent; steps: ToneStep[] }) {
  return (
    <RevealSection tone="surface" className="flex flex-col gap-10">
      <SectionIntro {...intro} className="max-w-3xl" />
      <ol className="grid gap-4 md:grid-cols-3">
        {steps.map((step, index) => (
          <motion.li key={step.label} variants={fadeUp} className="flex items-start gap-4 rounded-lg border border-border bg-app p-6">
            <span className={cn('inline-flex size-11 shrink-0 items-center justify-center rounded-full type-label text-on-dark', TONE_SOLID[step.tone])}>{index + 1}</span>
            <div className="flex flex-col gap-1.5">
              <h3 className="type-card-heading text-fg">{step.label}</h3>
              <p className="type-body text-fg-muted">{step.text}</p>
            </div>
          </motion.li>
        ))}
      </ol>
    </RevealSection>
  );
}
