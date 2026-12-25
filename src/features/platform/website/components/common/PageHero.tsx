import { motion } from 'motion/react';
import type { ReactNode } from 'react';
import type { PageHeroContent } from '@/features/platform/website/types';
import { EASE_OUT, fadeUp, group } from '../motion/presets';
import { Container } from './Container';
import { HeroEyebrow } from './HeroEyebrow';

export interface PageHeroProps {
  content: PageHeroContent;
  /** Buttons under the text. */
  actions?: ReactNode;
  /** Picture on the right. */
  visual: ReactNode;
}

/** Top of each public page: light gradient, text on the left, picture on the right. */
export function PageHero({ content, actions, visual }: PageHeroProps) {
  return (
    <section className="relative overflow-hidden bg-hero">
      <div aria-hidden="true" className="pointer-events-none absolute -top-32 -right-32 size-96 rounded-full bg-accent/10" />
      <Container className="relative grid items-center gap-12 pt-14 pb-16 sm:pt-20 lg:grid-cols-2 lg:gap-14 lg:pt-24 lg:pb-24">
        <motion.div variants={group(0.1, 0.05)} initial="hidden" animate="show" className="flex max-w-xl flex-col gap-6">
          <HeroEyebrow label={content.eyebrow} />
          <motion.h1 variants={fadeUp} className="text-4xl leading-[1.1] font-semibold tracking-tight text-fg sm:text-5xl lg:text-[3.1rem]">
            {content.title}
          </motion.h1>
          <motion.p variants={fadeUp} className="text-lg leading-relaxed text-fg-muted">
            {content.text}
          </motion.p>
          {actions && (
            <motion.div variants={fadeUp} className="flex flex-col gap-3 pt-2 min-[420px]:flex-row">
              {actions}
            </motion.div>
          )}
        </motion.div>
        <motion.div
          className="min-w-0"
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6, ease: EASE_OUT }}
        >
          {visual}
        </motion.div>
      </Container>
    </section>
  );
}
