import { motion } from 'motion/react';
import { cn } from '@/shared/utils/cn';
import { RevealSection } from '../common/RevealSection';
import { fadeUp } from '../motion/presets';

export interface AboutIntroProps {
  why: { title: string; text: string; steps: string[] };
  goal: {
    title: string;
    text: string;
    example: { overline: string; title: string; owner: string; status: string };
  };
}

const BARS = ['bg-illus-sky', 'bg-accent', 'bg-illus-gold', 'bg-illus-violet'];
const CARD = 'flex flex-col gap-4 rounded-xl border border-border bg-surface p-7 shadow-xs sm:p-9';

/** The problem Gale answers, and what it aims to make normal, side by side. */
export function AboutIntro({ why, goal }: AboutIntroProps) {
  return (
    <RevealSection className="grid gap-6 lg:grid-cols-2 lg:gap-8">
      <motion.div variants={fadeUp} className={CARD}>
        <h2 className="text-2xl leading-tight font-semibold text-fg sm:text-3xl">{why.title}</h2>
        <p className="type-body text-fg-muted">{why.text}</p>
        <ol className="mt-auto grid grid-cols-4 gap-2 pt-2">
          {why.steps.map((step, index) => (
            <li key={step} className="flex flex-col gap-2 type-label text-fg">
              <span aria-hidden="true" className={cn('h-1 rounded-pill', BARS[index % BARS.length])} />
              {step}
            </li>
          ))}
        </ol>
      </motion.div>
      <motion.div variants={fadeUp} className={CARD}>
        <h2 className="text-2xl leading-tight font-semibold text-fg sm:text-3xl">{goal.title}</h2>
        <p className="type-body text-fg-muted">{goal.text}</p>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 rounded-md bg-surface-muted p-5">
          <div className="flex flex-col gap-0.5">
            <span className="type-caption font-semibold text-fg-subtle">{goal.example.overline}</span>
            <span className="text-lg font-semibold text-fg">{goal.example.title}</span>
            <span className="type-body text-fg-muted">{goal.example.owner}</span>
          </div>
          <span className="rounded-pill bg-success-soft px-3 py-1 type-caption font-semibold text-success">{goal.example.status}</span>
        </div>
      </motion.div>
    </RevealSection>
  );
}
