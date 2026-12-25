import { motion } from 'motion/react';
import type { ReactNode } from 'react';
import { cn } from '@/shared/utils/cn';
import { group, onceInView } from '../motion/presets';
import { Container } from './Container';

const BACKGROUNDS = {
  plain: '',
  surface: 'border-y border-border bg-surface',
  navy: 'bg-auth-panel text-on-dark',
};

export interface RevealSectionProps {
  tone?: keyof typeof BACKGROUNDS;
  id?: string;
  /** Classes for the inner group, which holds the layout. */
  className?: string;
  children: ReactNode;
}

/** Page section whose children fade up one after another the first time it scrolls into view. */
export function RevealSection({ tone = 'plain', id, className, children }: RevealSectionProps) {
  return (
    <section id={id} className={cn('scroll-mt-20 py-16 sm:py-24', BACKGROUNDS[tone])}>
      <Container>
        <motion.div {...onceInView} variants={group(0.08)} className={className}>
          {children}
        </motion.div>
      </Container>
    </section>
  );
}
