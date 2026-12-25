import { motion } from 'motion/react';
import { Icon } from '@/shared/components/icons';
import { cn } from '@/shared/utils/cn';
import type { IconCard } from '@/features/platform/website/types';
import { fadeUp, hoverLift } from '../motion/presets';
import { TONE_TILE } from './tones';

/** Cards with an icon tile, title and text, three to a row on wide screens. Animates with its parent group. */
export function IconCardGrid({ items }: { items: IconCard[] }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => (
        <motion.article
          key={item.title}
          variants={fadeUp}
          {...hoverLift}
          className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-7 shadow-xs transition-shadow hover:shadow-md"
        >
          <span aria-hidden="true" className={cn('inline-flex size-12 items-center justify-center rounded-md', TONE_TILE[item.tone ?? 'teal'])}>
            <Icon name={item.icon} size="md" />
          </span>
          <h3 className="type-card-heading text-fg">{item.title}</h3>
          <p className="type-body text-fg-muted">{item.text}</p>
        </motion.article>
      ))}
    </div>
  );
}
