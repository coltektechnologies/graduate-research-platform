import { motion } from 'motion/react';
import { cn } from '@/shared/utils/cn';

/** Push each tile's words to its outer corner, away from the shield in the middle. */
const CORNERS = ['items-start justify-start text-left', 'items-end justify-start text-right', 'items-start justify-end text-left', 'items-end justify-end text-right'];

/** Security hero picture: four protections around a shield. */
export function ShieldVisual({ boxes }: { boxes: [string, string][] }) {
  return (
    <figure className="relative grid grid-cols-2 gap-3.5 p-1 sm:p-2">
      {boxes.slice(0, CORNERS.length).map(([first, second], index) => (
        <motion.div
          key={first}
          className={cn('flex min-h-36 flex-col gap-1 rounded-xl border border-illus-line bg-surface p-5 shadow-md sm:min-h-40 sm:p-6', CORNERS[index])}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 + index * 0.1, duration: 0.45 }}
        >
          <span className="text-base font-semibold text-fg sm:text-lg">{first}</span>
          <span className="type-body text-fg-muted">{second}</span>
        </motion.div>
      ))}
      <motion.span
        aria-hidden="true"
        className="absolute top-1/2 left-1/2 grid size-28 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-illus-line bg-surface shadow-lg ring-12 ring-hero-panel sm:size-32"
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.8, type: 'spring', stiffness: 300, damping: 16 }}
      >
        <svg viewBox="0 0 92 104" className="h-20 w-18 sm:h-24 sm:w-22">
          <path d="M46 4 84 18v30c0 26-17 44-38 52C25 92 8 74 8 48V18z" className="fill-illus-shield" />
          <path d="M30 52l11 11 22-24" fill="none" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" className="stroke-illus-ink" />
        </svg>
      </motion.span>
    </figure>
  );
}
