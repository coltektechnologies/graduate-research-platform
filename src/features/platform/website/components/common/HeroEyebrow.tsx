import { motion } from 'motion/react';
import { fadeUp } from '../motion/presets';

/** Small label above a hero title, with a short bar underneath that draws in from the left. */
export function HeroEyebrow({ label }: { label: string }) {
  return (
    <motion.div variants={fadeUp} className="flex flex-col items-start gap-2">
      <span className="rounded-pill bg-primary-soft px-3 py-1 type-label text-primary">{label}</span>
      <motion.span
        aria-hidden="true"
        className="h-1 w-10 origin-left rounded-pill bg-brand-navy/70 dark:bg-primary"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ delay: 0.45, duration: 0.5, ease: 'easeOut' }}
      />
    </motion.div>
  );
}
