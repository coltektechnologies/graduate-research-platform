import { motion } from 'motion/react';
import { cn } from '@/shared/utils/cn';
import type { HubStop } from '@/features/platform/website/types';
import { TONE_SOLID } from '../common/tones';
import { EASE_OUT, fadeUp } from '../motion/presets';

/** Corner cells for the first four points: top left, top right, bottom left, bottom right. */
const CELLS = ['col-start-1 row-start-1', 'col-start-3 row-start-1', 'col-start-1 row-start-3', 'col-start-3 row-start-3'];

/** The university at the centre, joined by dashed lines to people, policy, process and records. */
export function HubDiagram({ centre, points }: { centre: string; points: HubStop[] }) {
  return (
    <motion.div
      variants={fadeUp}
      className="relative grid grid-cols-3 grid-rows-[auto_auto_auto] items-center gap-x-3 gap-y-6 rounded-xl border border-illus-line bg-hero-panel p-4 sm:gap-x-5 sm:p-8"
    >
      <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full">
        <path
          d="M22 22 L50 50 M78 22 L50 50 M22 78 L50 50 M78 78 L50 50"
          fill="none"
          strokeWidth="2"
          strokeDasharray="6 6"
          vectorEffect="non-scaling-stroke"
          className="stroke-illus-line"
        />
      </svg>
      {points.slice(0, CELLS.length).map((point, index) => (
        <motion.div
          key={point.title}
          variants={fadeUp}
          className={cn('relative flex flex-col gap-1 rounded-lg border border-illus-line bg-surface p-3 shadow-md sm:p-4', CELLS[index])}
        >
          <span className="flex items-center gap-2 type-label text-fg sm:text-base">
            <span aria-hidden="true" className={cn('size-2.5 shrink-0 rounded-full', TONE_SOLID[point.tone])} />
            {point.title}
          </span>
          <span className="type-caption text-fg-muted">{point.caption}</span>
        </motion.div>
      ))}
      <motion.div
        className="relative col-start-2 row-start-2 flex flex-col items-center gap-3 rounded-xl border border-illus-line bg-surface px-2 py-5 text-center shadow-lg"
        initial={{ scale: 0.8, opacity: 0 }}
        whileInView={{ scale: 1, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, ease: EASE_OUT }}
      >
        <span aria-hidden="true" className="h-1.5 w-11 rounded-pill bg-primary" />
        <svg viewBox="0 0 48 48" aria-hidden="true" className="size-11 fill-illus-ink sm:size-13 dark:fill-on-dark">
          <path d="M24 6 42 15v4H6v-4z M9 21h6v15H9z M21 21h6v15h-6z M33 21h6v15h-6z M6 38h36v4H6z" />
        </svg>
        <span className="type-label text-fg">{centre}</span>
      </motion.div>
    </motion.div>
  );
}
