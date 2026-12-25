import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { buttonClasses } from '@/shared/components/ui';
import { cn } from '@/shared/utils/cn';
import type { HomeJourneyContent, PageHeroContent, WebsiteLink } from '@/features/platform/website/types';
import { Container } from '../common/Container';
import { fadeUp, group, hoverLift } from '../motion/presets';
import { HighlightStrip } from './HighlightStrip';
import { JourneyCard } from './JourneyCard';

export interface HomeHeroProps {
  content: PageHeroContent;
  primaryAction: WebsiteLink;
  secondaryAction: WebsiteLink;
  journey: HomeJourneyContent;
  highlights: string[];
}

const MotionLink = motion.create(Link);

/** Navy home hero: the message on the left, the research journey card on the right. */
export function HomeHero({ content, primaryAction, secondaryAction, journey, highlights }: HomeHeroProps) {
  return (
    <section className="relative overflow-hidden bg-auth-panel text-on-dark">
      <div aria-hidden="true" className="absolute -top-40 -left-40 size-[28rem] rounded-full bg-auth-panel-card/60 blur-3xl" />
      <Container className="relative grid items-center gap-14 pt-14 pb-16 sm:pt-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-10 lg:pt-24 lg:pb-24">
        <motion.div className="flex max-w-xl flex-col gap-6" variants={group(0.1, 0.05)} initial="hidden" animate="show">
          <motion.p variants={fadeUp} className="flex items-center gap-3 type-label text-brand-teal">
            <span aria-hidden="true" className="h-0.5 w-8 rounded-pill bg-brand-teal" />
            {content.eyebrow}
          </motion.p>
          <motion.h1 variants={fadeUp} className="text-4xl leading-[1.1] font-semibold tracking-tight sm:text-5xl lg:text-[3.4rem]">
            {content.title}
          </motion.h1>
          <motion.p variants={fadeUp} className="max-w-lg text-lg leading-relaxed text-on-dark/75">
            {content.text}
          </motion.p>
          <motion.div variants={fadeUp} className="flex flex-col gap-3 pt-2 min-[420px]:flex-row">
            <MotionLink
              to={primaryAction.to}
              {...hoverLift}
              className={buttonClasses({ variant: 'primary', size: 'lg', className: 'border-transparent bg-brand-teal text-brand-navy hover:bg-brand-teal/90' })}
            >
              {primaryAction.label}
            </MotionLink>
            <MotionLink
              to={secondaryAction.to}
              {...hoverLift}
              className={cn(
                buttonClasses({ variant: 'secondary', size: 'lg' }),
                'border-on-dark/30 bg-transparent text-on-dark hover:bg-on-dark/10 hover:text-on-dark',
              )}
            >
              {secondaryAction.label}
            </MotionLink>
          </motion.div>
        </motion.div>

        <div className="flex justify-center px-3 pt-6 sm:px-6 lg:justify-end lg:pt-0">
          <JourneyCard {...journey} />
        </div>
      </Container>

      <div className="relative bg-surface">
        <Container className="py-5">
          <HighlightStrip items={highlights} />
        </Container>
      </div>
    </section>
  );
}
