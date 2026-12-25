import { motion } from 'motion/react';
import { Icon } from '@/shared/components/icons';
import type { IconCard, SectionIntroContent } from '@/features/platform/website/types';
import { RevealSection } from '../common/RevealSection';
import { SectionIntro } from '../common/SectionIntro';
import { fadeUp, hoverLift } from '../motion/presets';

/** Navy cards, four to a row on wide screens. */
export function IntegrityGrid({ intro, items }: { intro: SectionIntroContent; items: IconCard[] }) {
  return (
    <RevealSection className="flex flex-col gap-10">
      <SectionIntro {...intro} />
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item) => (
          <motion.li key={item.title} variants={fadeUp} {...hoverLift} className="flex flex-col gap-3 rounded-lg bg-auth-panel p-6 text-on-dark">
            <span aria-hidden="true" className="inline-flex size-10 items-center justify-center rounded-md bg-auth-panel-card text-brand-teal">
              <Icon name={item.icon} size="md" />
            </span>
            <h3 className="type-card-heading text-on-dark">{item.title}</h3>
            <p className="type-body text-on-dark/75">{item.text}</p>
          </motion.li>
        ))}
      </ul>
    </RevealSection>
  );
}
