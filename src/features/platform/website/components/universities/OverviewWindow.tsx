import { motion } from 'motion/react';
import { cn } from '@/shared/utils/cn';
import type { OverviewCase, OverviewStat } from '@/features/platform/website/types';
import { TONE_CHIP, TONE_SOLID } from '../common/tones';

export interface OverviewWindowProps {
  title: string;
  note: string;
  stats: OverviewStat[];
  listTitle: string;
  cases: OverviewCase[];
}

/** For universities hero picture: a Graduate School overview screen with figures and cases needing action. */
export function OverviewWindow({ title, note, stats, listTitle, cases }: OverviewWindowProps) {
  return (
    <figure className="overflow-hidden rounded-xl border border-illus-line bg-surface shadow-lg">
      <figcaption className="flex items-center justify-between gap-3 border-b border-border bg-surface-muted/60 px-5 py-3">
        <span aria-hidden="true" className="flex gap-1.5">
          <span className="size-2.5 rounded-full bg-border-strong" />
          <span className="size-2.5 rounded-full bg-border-strong" />
          <span className="size-2.5 rounded-full bg-border-strong" />
        </span>
        <span className="type-label text-fg">{title}</span>
        <span className="type-caption text-fg-subtle">{note}</span>
      </figcaption>
      <div className="flex flex-col gap-5 p-5 sm:p-6">
        <div className="grid grid-cols-3 gap-3">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.label}
              className="relative flex flex-col gap-1 overflow-hidden rounded-md bg-app p-3 pt-4 sm:p-4 sm:pt-5"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.45 + index * 0.1, duration: 0.4 }}
            >
              <span aria-hidden="true" className={cn('absolute inset-x-0 top-0 h-1', TONE_SOLID[stat.tone])} />
              <span className="type-caption text-fg-muted sm:type-body">{stat.label}</span>
              <span className={cn('text-2xl leading-tight font-semibold sm:text-3xl', stat.alert ? 'text-danger' : 'text-fg')}>{stat.value}</span>
            </motion.div>
          ))}
        </div>
        <div className="flex flex-col">
          <span className="pb-2.5 type-label text-fg">{listTitle}</span>
          {cases.map((item, index) => (
            <motion.div
              key={item.title}
              className="flex items-center gap-3 border-t border-border/70 py-3"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.8 + index * 0.12, duration: 0.4 }}
            >
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="truncate type-label text-fg">{item.title}</span>
                <span className="truncate type-caption text-fg-subtle">{item.meta} · {item.owner}</span>
              </span>
              <span className={cn('shrink-0 rounded-pill px-2.5 py-0.5 type-caption font-semibold', TONE_CHIP[item.tone])}>{item.stage}</span>
            </motion.div>
          ))}
        </div>
      </div>
    </figure>
  );
}
