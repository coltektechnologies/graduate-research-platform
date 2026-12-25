import { motion } from 'motion/react';
import { Icon } from '@/shared/components/icons';
import { fadeUp, group } from '../motion/presets';

/** Row of short product highlights under the hero, each with a check. */
export function HighlightStrip({ items }: { items: string[] }) {
  return (
    <motion.ul
      variants={group(0.07, 0.6)}
      initial="hidden"
      animate="show"
      className="grid grid-cols-1 gap-x-6 gap-y-3 min-[480px]:grid-cols-2 lg:flex lg:justify-between"
    >
      {items.map((item) => (
        <motion.li key={item} variants={fadeUp} className="flex items-center gap-2.5 type-label text-fg">
          <span aria-hidden="true" className="inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent">
            <Icon name="check" size="sm" />
          </span>
          {item}
        </motion.li>
      ))}
    </motion.ul>
  );
}
