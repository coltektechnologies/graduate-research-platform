import { motion } from 'motion/react';
import { Icon } from '@/shared/components/icons';
import type { IconCard, SectionIntroContent } from '@/features/platform/website/types';
import { RevealSection } from '../common/RevealSection';
import { SectionIntro } from '../common/SectionIntro';
import { fadeUp } from '../motion/presets';

/** Ruled list of features, each with an icon, in up to three columns. */
export function FeatureList({ intro, items }: { intro: SectionIntroContent; items: IconCard[] }) {
  return (
    <RevealSection tone="surface" className="flex flex-col gap-10">
      <SectionIntro {...intro} />
      <ul className="grid gap-x-10 md:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <motion.li key={item.title} variants={fadeUp} className="flex gap-4 border-t border-border py-6">
            <span aria-hidden="true" className="inline-flex size-11 shrink-0 items-center justify-center rounded-md bg-info-soft text-info">
              <Icon name={item.icon} size="md" />
            </span>
            <div className="flex flex-col gap-1.5">
              <h3 className="type-card-heading text-fg">{item.title}</h3>
              <p className="type-body text-fg-muted">{item.text}</p>
            </div>
          </motion.li>
        ))}
      </ul>
    </RevealSection>
  );
}
