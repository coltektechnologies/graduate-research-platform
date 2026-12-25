import { motion } from 'motion/react';
import { cn } from '@/shared/utils/cn';
import type { HubPoint, ToneChip } from '@/features/platform/website/types';
import { RevealSection } from '../common/RevealSection';
import { TONE_CHIP } from '../common/tones';
import { fadeUp } from '../motion/presets';

export interface ControlSectionProps {
  title: string;
  text: string;
  chips: ToneChip[];
  plane: { title: string; text: string; areas: HubPoint[]; footnote: string };
}

/** Why the university stays in charge: text and chips on the left, the navy control plane on the right. */
export function ControlSection({ title, text, chips, plane }: ControlSectionProps) {
  return (
    <RevealSection className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
      <motion.div variants={fadeUp} className="flex flex-col gap-4">
        <h2 className="text-3xl leading-tight font-semibold tracking-tight text-fg sm:text-4xl">{title}</h2>
        <p className="text-lg leading-relaxed text-fg-muted">{text}</p>
        <ul className="flex flex-wrap gap-2 pt-1">
          {chips.map((chip) => (
            <li key={chip.label} className={cn('rounded-pill px-3 py-1.5 type-caption font-semibold', TONE_CHIP[chip.tone])}>
              {chip.label}
            </li>
          ))}
        </ul>
      </motion.div>
      <motion.div variants={fadeUp} className="flex flex-col gap-5 rounded-xl bg-auth-panel p-6 text-on-dark sm:p-8">
        <div className="flex flex-col gap-1">
          <span className="text-lg font-semibold">{plane.title}</span>
          <span className="type-body text-on-dark/70">{plane.text}</span>
        </div>
        <ul className="grid grid-cols-2 gap-3">
          {plane.areas.map((area) => (
            <li key={area.title} className="flex flex-col gap-1 rounded-md border border-on-dark/10 bg-auth-panel-card p-4">
              <span className="font-semibold">{area.title}</span>
              <span className="type-caption text-on-dark/70">{area.caption}</span>
            </li>
          ))}
        </ul>
        <p className="flex items-center gap-2 type-body text-on-dark/80">
          <span aria-hidden="true" className="size-2 rounded-full bg-brand-teal" />
          {plane.footnote}
        </p>
      </motion.div>
    </RevealSection>
  );
}
