import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { buttonClasses } from '@/shared/components/ui';
import type { WebsiteLink } from '@/features/platform/website/types';
import { Container } from '../common/Container';
import { fadeUp, group, hoverLift, onceInView } from '../motion/presets';
import { SectionIntro } from '../common/SectionIntro';

export interface HomeCtaProps {
  title: string;
  text: string;
  primaryAction: WebsiteLink;
  secondaryAction: WebsiteLink;
}

const MotionLink = motion.create(Link);

/** Closing call to action at the bottom of the home page. */
export function HomeCta({ title, text, primaryAction, secondaryAction }: HomeCtaProps) {
  return (
    <section className="py-16 sm:py-24">
      <Container>
        <motion.div {...onceInView} variants={group(0.1)} className="flex flex-col items-center gap-8 text-center">
          <SectionIntro title={title} text={text} className="items-center" />
          <motion.div variants={fadeUp} className="flex flex-col gap-3 min-[420px]:flex-row">
            <MotionLink to={primaryAction.to} {...hoverLift} className={buttonClasses({ variant: 'primary', size: 'lg' })}>
              {primaryAction.label}
            </MotionLink>
            <MotionLink to={secondaryAction.to} {...hoverLift} className={buttonClasses({ variant: 'secondary', size: 'lg' })}>
              {secondaryAction.label}
            </MotionLink>
          </motion.div>
        </motion.div>
      </Container>
    </section>
  );
}
