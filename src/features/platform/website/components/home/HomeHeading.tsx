import { motion } from 'motion/react';
import { cn } from '@/shared/utils/cn';
import { fadeUp } from '../motion/presets';

export interface HomeHeadingProps {
  eyebrow?: string;
  title: string;
  text?: string;
  /** Light text, for navy sections. */
  inverse?: boolean;
  className?: string;
}

/** Eyebrow, serif title and intro line for a home section. Animates with its parent group. */
export function HomeHeading({ eyebrow, title, text, inverse, className }: HomeHeadingProps) {
  return (
    <motion.div variants={fadeUp} className={cn('flex max-w-2xl flex-col gap-3', className)}>
      {eyebrow && <p className={cn('type-label', inverse ? 'text-brand-teal' : 'text-primary')}>{eyebrow}</p>}
      <h2 className={cn('text-3xl leading-tight font-semibold tracking-tight sm:text-4xl', inverse ? 'text-on-dark' : 'text-fg')}>{title}</h2>
      {text && <p className={cn('text-lg leading-relaxed', inverse ? 'text-on-dark/75' : 'text-fg-muted')}>{text}</p>}
    </motion.div>
  );
}
