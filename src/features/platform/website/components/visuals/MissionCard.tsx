import { motion } from 'motion/react';
import { Icon, type IconName } from '@/shared/components/icons';
import { cn } from '@/shared/utils/cn';

export interface MissionCardProps {
  overline: string;
  statement: string;
  steps: { label: string; icon: IconName }[];
}

/** Colour of each step's circle, in order; the last one, the archive, is navy. */
const CIRCLES = ['bg-info-soft text-info', 'bg-accent-soft text-accent', 'bg-violet-soft text-primary', 'bg-warning-soft text-warning', 'bg-brand-navy text-on-dark'];

/** About hero picture: why Gale exists, and the people a thesis passes through. */
export function MissionCard({ overline, statement, steps }: MissionCardProps) {
  return (
    <figure className="flex flex-col gap-6 rounded-xl border border-illus-line bg-surface p-6 shadow-lg sm:p-9">
      <span className="type-label text-primary">{overline}</span>
      <blockquote className="text-xl leading-snug font-semibold text-fg sm:text-2xl">{statement}</blockquote>
      <ol className="relative grid grid-cols-5 gap-1.5 pt-2">
        <span aria-hidden="true" className="absolute inset-x-[10%] top-8 h-0.5 bg-illus-line" />
        {steps.map((step, index) => (
          <motion.li
            key={step.label}
            className="relative flex flex-col items-center gap-2.5 text-center"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 + index * 0.12, duration: 0.4 }}
          >
            <span aria-hidden="true" className={cn('inline-flex size-12 items-center justify-center rounded-full ring-5 ring-surface', CIRCLES[index % CIRCLES.length])}>
              <Icon name={step.icon} size="md" />
            </span>
            <span className="type-caption font-semibold text-fg sm:type-label">{step.label}</span>
          </motion.li>
        ))}
      </ol>
    </figure>
  );
}
