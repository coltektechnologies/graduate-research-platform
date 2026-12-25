import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { buttonClasses } from '@/shared/components/ui';
import type { HomeJourneyContent, PageHeroContent, WebsiteLink } from '@/features/platform/website/types';
import { Container } from '../common/Container';
import { HeroEyebrow } from '../common/HeroEyebrow';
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

/** Home hero: the message on the left, the research journey card on the right. */
export function HomeHero({ content, primaryAction, secondaryAction, journey, highlights }: HomeHeroProps) {
  return (
    <section className="relative overflow-hidden bg-hero text-fg">
      <div aria-hidden="true" className="pointer-events-none absolute -top-32 -right-32 size-96 rounded-full bg-accent/10" />
      <Container className="relative grid items-center gap-14 pt-14 pb-16 sm:pt-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-10 lg:pt-24 lg:pb-24">
        <motion.div className="flex max-w-xl flex-col gap-6" variants={group(0.1, 0.05)} initial="hidden" animate="show">
          <HeroEyebrow label={content.eyebrow} />
          <motion.h1 variants={fadeUp} className="text-4xl leading-[1.1] font-semibold tracking-tight text-fg sm:text-5xl lg:text-[3.4rem]">
            {content.title}
          </motion.h1>
          <motion.p variants={fadeUp} className="max-w-lg text-lg leading-relaxed text-fg-muted">
            {content.text}
          </motion.p>
          <motion.div variants={fadeUp} className="flex flex-col gap-3 pt-2 min-[420px]:flex-row">
            <MotionLink
              to={primaryAction.to}
              {...hoverLift}
              className={buttonClasses({ variant: 'primary', size: 'lg' })}
            >
              {primaryAction.label}
            </MotionLink>
            <MotionLink
              to={secondaryAction.to}
              {...hoverLift}
              className={buttonClasses({ variant: 'secondary', size: 'lg' })}
            >
              {secondaryAction.label}
            </MotionLink>
          </motion.div>
        </motion.div>

        <div className="flex justify-center px-3 pt-6 sm:px-6 lg:justify-end lg:pt-0">
          <JourneyCard {...journey} />
        </div>
      </Container>

      <div className="relative border-y border-border bg-surface">
        <Container className="py-5">
          <HighlightStrip items={highlights} />
        </Container>
      </div>
    </section>
  );
}
