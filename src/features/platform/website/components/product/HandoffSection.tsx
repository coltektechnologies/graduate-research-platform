import { motion } from 'motion/react';
import type { SectionIntroContent, TaggedItem } from '@/features/platform/website/types';
import { RevealSection } from '../common/RevealSection';
import { SectionIntro } from '../common/SectionIntro';
import { fadeUp } from '../motion/presets';

/** What stays protected as a case moves between people: intro on the left, three tagged rows on the right. */
export function HandoffSection({ intro, items }: { intro: SectionIntroContent; items: TaggedItem[] }) {
  return (
    <RevealSection tone="surface" className="grid gap-12 lg:grid-cols-2 lg:gap-16">
      <SectionIntro {...intro} />
      <ul className="flex flex-col">
        {items.map((item) => (
          <motion.li key={item.title} variants={fadeUp} className="flex gap-5 border-t border-border py-6">
            <span className="h-fit w-24 shrink-0 rounded-pill bg-accent-soft py-1 text-center type-caption font-semibold text-fg">{item.tag}</span>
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
