import { motion } from 'motion/react';
import { Icon } from '@/shared/components/icons';
import type { SectionIntroContent } from '@/features/platform/website/types';
import { RevealSection } from '../common/RevealSection';
import { SectionIntro } from '../common/SectionIntro';
import { fadeUp } from '../motion/presets';

/** Intro on the left; on the right, a grid of short items, each with a check. */
export function ChecklistSection({ intro, items }: { intro: SectionIntroContent; items: string[] }) {
  return (
    <RevealSection className="grid gap-12 lg:grid-cols-2 lg:gap-16">
      <SectionIntro {...intro} />
      <ul className="grid gap-3 sm:grid-cols-2">
        {items.map((item) => (
          <motion.li key={item} variants={fadeUp} className="flex items-center gap-3 rounded-md border border-border bg-surface p-4 type-label text-fg shadow-xs">
            <span aria-hidden="true" className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent">
              <Icon name="check" size="sm" />
            </span>
            {item}
          </motion.li>
        ))}
      </ul>
    </RevealSection>
  );
}
