import { motion } from 'motion/react';
import { cn } from '@/shared/utils/cn';
import type { CtaContent } from '@/features/platform/website/types';
import { fadeUp, onceInView } from '../motion/presets';
import { ActionLink } from './ActionLink';
import { Container } from './Container';

/** Closing call to action: a soft blue or navy panel, or centred text with no panel. */
export function CtaBand({ content, tone = 'soft' }: { content: CtaContent; tone?: 'soft' | 'navy' | 'plain' }) {
  const plain = tone === 'plain';
  return (
    <section className="py-16 sm:py-24">
      <Container>
        <motion.div
          {...onceInView}
          variants={fadeUp}
          className={cn(
            'flex flex-col gap-6',
            plain ? 'items-center text-center' : 'rounded-xl p-8 sm:p-14 lg:flex-row lg:items-center lg:justify-between',
            tone === 'soft' && 'bg-primary-soft',
            tone === 'navy' && 'bg-auth-panel text-on-dark',
          )}
        >
          <div className={cn('flex max-w-2xl flex-col gap-3', plain && 'items-center')}>
            <h2 className={cn('text-2xl leading-tight font-semibold tracking-tight sm:text-3xl', tone === 'navy' ? 'text-on-dark' : 'text-fg')}>{content.title}</h2>
            <p className={cn('text-base leading-relaxed sm:text-lg', tone === 'navy' ? 'text-on-dark/75' : 'text-fg-muted')}>{content.text}</p>
          </div>
          <ActionLink link={content.action} look={tone === 'navy' ? 'teal' : 'primary'} className={cn('shrink-0', !plain && 'self-start lg:self-auto')} />
        </motion.div>
      </Container>
    </section>
  );
}
