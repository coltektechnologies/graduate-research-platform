import { motion } from 'motion/react';
import { cn } from '@/shared/utils/cn';
import type { FlowStop } from '@/features/platform/website/types';
import { EASE_OUT } from '../motion/presets';

/** Where each stop sits in the picture, left to right, as a wave. */
const SPOTS = [
  { x: '15%', y: '59%' },
  { x: '39%', y: '31%' },
  { x: '62%', y: '66%' },
  { x: '85%', y: '35%' },
];

const FIGURES: Record<FlowStop['figure'], string> = {
  person: 'M24 7a8 8 0 110 16 8 8 0 010-16z M9 41c0-8.5 6.5-14 15-14s15 5.5 15 14z',
  document: 'M10 9h28v30H10z M16 17h16v3H16z M16 23h16v3H16z M16 29h10v3H16z',
  building: 'M24 6 42 15v4H6v-4z M9 21h6v15H9z M21 21h6v15h-6z M33 21h6v15h-6z M6 38h36v4H6z',
};

const STATUS_DOT: Record<FlowStop['status'], string> = {
  done: 'bg-accent',
  now: 'bg-primary',
  next: 'bg-illus-gold',
};

/** Product hero picture: the people and offices a case passes through, joined by a teal wave. */
export function PeopleFlow({ title, stops }: { title: string; stops: FlowStop[] }) {
  return (
    <figure className="relative h-[22rem] rounded-xl border border-illus-line bg-surface shadow-lg">
      <figcaption className="absolute top-5 left-6 type-label text-fg-muted">{title}</figcaption>
      <motion.svg
        aria-hidden="true"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="absolute inset-0 size-full"
        initial={{ clipPath: 'inset(0 100% 0 0)' }}
        animate={{ clipPath: 'inset(0 0% 0 0)' }}
        transition={{ delay: 0.5, duration: 1.2, ease: 'easeInOut' }}
      >
        <path
          d="M15 52 C27 52 27 24 39 24 S51 59 62 59 S73 28 85 28"
          fill="none"
          strokeWidth="6"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          className="stroke-accent"
        />
      </motion.svg>
      {SPOTS.flatMap((spot, index) => {
        const stop = stops[index];
        return stop ? [{ stop, spot, index }] : [];
      }).map(({ stop, spot, index }) => (
        <motion.div
          key={stop.label}
          className="absolute flex w-[22%] -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-3 text-center"
          style={{ left: spot.x, top: spot.y }}
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4 + index * 0.25, duration: 0.45, ease: EASE_OUT }}
        >
          <span className="relative grid aspect-square w-full max-w-24 place-items-center rounded-xl border border-illus-line bg-surface shadow-md">
            <svg viewBox="0 0 48 48" aria-hidden="true" className="size-1/2 fill-illus-ink dark:fill-on-dark">
              <path d={FIGURES[stop.figure]} fillRule="evenodd" />
            </svg>
            <span aria-hidden="true" className={cn('absolute -bottom-2 size-4 rounded-full ring-3 ring-surface', STATUS_DOT[stop.status])} />
          </span>
          <span className="flex flex-col gap-0.5">
            <span className="type-label text-fg">{stop.label}</span>
            <span className="hidden type-caption text-fg-subtle sm:block">{stop.caption}</span>
          </span>
        </motion.div>
      ))}
    </figure>
  );
}
