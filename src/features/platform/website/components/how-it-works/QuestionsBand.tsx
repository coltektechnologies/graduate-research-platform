import { motion } from 'motion/react';
import type { SectionIntroContent } from '@/features/platform/website/types';
import { RevealSection } from '../common/RevealSection';
import { SectionIntro } from '../common/SectionIntro';
import { fadeUp } from '../motion/presets';

/** Navy band with the four questions every screen answers. */
export function QuestionsBand({ intro, questions }: { intro: SectionIntroContent; questions: string[] }) {
  return (
    <RevealSection tone="navy" className="flex flex-col gap-10">
      <SectionIntro {...intro} inverse />
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {questions.map((question) => (
          <motion.li key={question} variants={fadeUp} className="flex flex-col gap-4 rounded-lg border border-on-dark/10 bg-auth-panel-card p-6">
            <span aria-hidden="true" className="inline-flex size-10 items-center justify-center rounded-md bg-brand-teal text-lg font-semibold text-brand-navy">?</span>
            <p className="text-lg leading-snug font-semibold text-on-dark">{question}</p>
          </motion.li>
        ))}
      </ul>
    </RevealSection>
  );
}
