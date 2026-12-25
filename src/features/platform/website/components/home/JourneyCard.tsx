import { motion, useReducedMotion } from 'motion/react';
import { Icon } from '@/shared/components/icons';
import { cn } from '@/shared/utils/cn';
import type { HomeJourneyContent, JourneyNode } from '@/features/platform/website/types';
import { EASE_OUT } from '../motion/presets';

/** When the card itself has finished appearing, in seconds. */
const CARD_IN = 0.45;

const NODE_STYLES: Record<JourneyNode['state'], string> = {
  done: 'bg-accent text-on-dark ring-accent',
  now: 'bg-primary text-on-dark ring-primary shadow-[0_0_0_6px_rgb(22_135_197/0.16)]',
  next: 'bg-surface text-fg-muted ring-border-strong',
};

/** Share of the track up to the current stage, e.g. stage 3 of 5 → 50%. */
const progressOf = (nodes: JourneyNode[]) => {
  const current = Math.max(0, nodes.findIndex((node) => node.state === 'now'));
  return nodes.length > 1 ? current / (nodes.length - 1) : 0;
};

function StageDot({ node, index }: { node: JourneyNode; index: number }) {
  const reduce = useReducedMotion();
  const delay = CARD_IN + 0.2 + index * 0.18;

  return (
    <span className={cn('relative inline-flex size-10 shrink-0 items-center justify-center rounded-full ring-2 type-label', NODE_STYLES[node.state])}>
      {node.state === 'done' ? (
        <motion.span
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay, type: 'spring', stiffness: 420, damping: 18 }}
          className="inline-flex"
        >
          <Icon name="check" size="md" />
        </motion.span>
      ) : (
        node.step
      )}
      {node.state === 'now' && !reduce && (
        <motion.span
          aria-hidden="true"
          className="absolute inset-0 rounded-full ring-2 ring-primary"
          initial={{ scale: 1, opacity: 0 }}
          animate={{ scale: [1, 1.5], opacity: [0.5, 0] }}
          transition={{ delay: delay + 0.3, duration: 1.8, repeat: Infinity, ease: 'easeOut' }}
        />
      )}
    </span>
  );
}

/** Graduation cap on the card's corner: drops in, then floats gently. */
function FloatingCap() {
  const reduce = useReducedMotion();
  return (
    <motion.div
      aria-hidden="true"
      className="absolute -top-7 -right-3 z-10 sm:-top-9 sm:-right-6"
      initial={{ opacity: 0, y: -40, rotate: -12 }}
      animate={{ opacity: 1, y: 0, rotate: -8 }}
      transition={{ delay: CARD_IN, type: 'spring', stiffness: 260, damping: 14 }}
    >
      <motion.svg
        viewBox="0 0 96 80"
        className="h-16 w-20 drop-shadow-lg sm:h-20 sm:w-24"
        animate={reduce ? undefined : { y: [0, -6, 0] }}
        transition={{ delay: CARD_IN + 0.8, duration: 4, repeat: Infinity, ease: 'easeInOut' }}
      >
        <path d="M24 40v16c0 6 11 11 24 11s24-5 24-11V40L48 52z" className="fill-brand-teal stroke-on-dark" strokeWidth="2" />
        <path d="M4 30 48 8l44 22-44 22z" className="fill-brand-teal stroke-on-dark" strokeWidth="2" strokeLinejoin="round" />
        <path d="M80 34v22" strokeWidth="3" strokeLinecap="round" className="stroke-warning" />
        <circle cx="80" cy="60" r="5" className="fill-warning" />
      </motion.svg>
    </motion.div>
  );
}

/** White card with the five research stages and the shared record, shown in the home hero. */
export function JourneyCard({ title, progress, nodes, record }: HomeJourneyContent) {
  const share = progressOf(nodes);
  const filled = nodes.filter((node) => node.state !== 'next').length;

  return (
    <motion.div
      className="relative w-full max-w-136"
      initial={{ opacity: 0, y: 28, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay: 0.15, duration: CARD_IN + 0.15, ease: EASE_OUT }}
    >
      <div aria-hidden="true" className="absolute -inset-6 z-0 rounded-full bg-accent/15 blur-2xl sm:-inset-10" />
      <FloatingCap />

      <figure className="relative flex flex-col gap-6 rounded-xl border border-illus-line bg-surface p-5 shadow-lg sm:p-7">
        <figcaption className="flex items-center justify-between gap-4 pr-12 sm:pr-14">
          <span className="type-caption font-semibold tracking-[0.08em] text-fg-muted uppercase">{title}</span>
          <span className="shrink-0 rounded-pill bg-primary-soft px-2.5 py-0.5 type-caption text-primary">{progress}</span>
        </figcaption>

        {/* Stages: a row on wider screens, a column on phones. */}
        <ol className="relative grid gap-4 sm:grid-cols-5 sm:gap-2">
          <span aria-hidden="true" className="absolute top-5 bottom-5 left-5 w-0.5 -translate-x-1/2 rounded-pill bg-border sm:top-5 sm:right-[10%] sm:bottom-auto sm:left-[10%] sm:h-0.5 sm:w-auto sm:translate-x-0" />
          <motion.span
            aria-hidden="true"
            className="absolute top-5 left-5 hidden h-0.5 origin-left rounded-pill bg-accent sm:left-[10%] sm:block"
            style={{ width: `${share * 80}%` }}
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ delay: CARD_IN + 0.15, duration: 0.2 + filled * 0.18, ease: 'easeInOut' }}
          />
          <motion.span
            aria-hidden="true"
            className="absolute top-5 left-5 w-0.5 origin-top -translate-x-1/2 rounded-pill bg-accent sm:hidden"
            style={{ height: `calc(${share} * (100% - 2.5rem))` }}
            initial={{ scaleY: 0 }}
            animate={{ scaleY: 1 }}
            transition={{ delay: CARD_IN + 0.15, duration: 0.2 + filled * 0.18, ease: 'easeInOut' }}
          />
          {nodes.map((node, index) => (
            <li
              key={node.step}
              aria-current={node.state === 'now' ? 'step' : undefined}
              className="relative flex items-center gap-3 sm:flex-col sm:gap-2 sm:text-center"
            >
              <StageDot node={node} index={index} />
              <span className="flex flex-col">
                <span className={cn('type-label', node.state === 'next' ? 'text-fg-muted' : 'text-fg')}>{node.label}</span>
                <span className="type-caption text-fg-subtle">{node.caption}</span>
              </span>
            </li>
          ))}
        </ol>

        <motion.div
          className="flex flex-col gap-3 rounded-lg border border-border bg-app p-4"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: CARD_IN + 0.9, duration: 0.45, ease: EASE_OUT }}
        >
          <div className="flex items-center gap-3">
            <span aria-hidden="true" className="inline-flex size-9 items-center justify-center rounded-sm bg-brand-navy text-on-dark">
              <Icon name="file" size="sm" />
            </span>
            <span className="flex-1 type-label text-fg">{record.title}</span>
            <span className="inline-flex items-center gap-1 rounded-pill bg-success-soft px-2.5 py-0.5 type-caption text-success">
              <Icon name="badgeCheck" size="sm" />
              {record.badge}
            </span>
          </div>
          <ul className="flex flex-wrap gap-1.5">
            {record.items.map((item) => (
              <li key={item} className="rounded-pill border border-border bg-surface px-2.5 py-0.5 type-caption text-fg-muted">
                {item}
              </li>
            ))}
          </ul>
        </motion.div>
      </figure>
    </motion.div>
  );
}
