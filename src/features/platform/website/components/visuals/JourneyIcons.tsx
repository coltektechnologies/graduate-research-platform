import { motion } from 'motion/react';
import { Icon } from '@/shared/components/icons';
import type { JourneyStep } from '@/features/platform/website/types';

const TILE: Record<JourneyStep['tone'], string> = {
  sky: 'bg-illus-sky',
  teal: 'bg-illus-teal',
  gold: 'bg-illus-gold',
  green: 'bg-illus-green',
  violet: 'bg-illus-violet',
};

/** How it works hero picture: the five steps of the journey as coloured tiles. */
export function JourneyIcons({ title, text, steps }: { title: string; text: string; steps: JourneyStep[] }) {
  return (
    <figure className="flex flex-col gap-7 rounded-xl border border-illus-line bg-surface p-6 shadow-lg sm:p-8">
      <figcaption className="flex flex-col gap-1.5">
        <span className="text-xl font-semibold text-fg">{title}</span>
        <span className="type-body text-fg-muted">{text}</span>
      </figcaption>
      <ol className="grid grid-cols-5 gap-2">
        {steps.map((step, index) => (
          <motion.li
            key={step.label}
            className="flex flex-col items-center gap-2.5 text-center"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45 + index * 0.12, duration: 0.4 }}
          >
            <span aria-hidden="true" className={`inline-flex size-12 items-center justify-center rounded-lg text-illus-ink sm:size-14 ${TILE[step.tone]}`}>
              <Icon name={step.icon} size="lg" />
            </span>
            <span className="type-caption font-semibold text-fg sm:type-label">{step.label}</span>
          </motion.li>
        ))}
      </ol>
    </figure>
  );
}
