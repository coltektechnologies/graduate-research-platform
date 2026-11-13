import { useEffect, useState } from 'react';
import { StatusBadge, type BadgeTone } from '@/shared/components/ui';
import { cn } from '@/shared/utils/cn';
import type { JourneyStage, StageStatus } from '@/features/platform/website/types';

/** Node positions in percent. Stages alternate between the top and bottom rows. */
const ROW_TOP = 30;
const ROW_BOTTOM = 70;
const AUTO_PLAY_MS = 3500;

const STATUS_BADGE: Record<StageStatus, { tone: BadgeTone; label: string }> = {
  done: { tone: 'success', label: 'Completed' },
  current: { tone: 'info', label: 'In progress' },
  upcoming: { tone: 'neutral', label: 'Upcoming' },
};

const positionOf = (index: number, total: number) => ({
  x: total === 1 ? 50 : 8 + (84 / (total - 1)) * index,
  y: index % 2 === 0 ? ROW_TOP : ROW_BOTTOM,
});

const toPoints = (stages: JourneyStage[], count: number) =>
  stages
    .slice(0, count)
    .map((_, index) => {
      const { x, y } = positionOf(index, stages.length);
      return `${x},${y}`;
    })
    .join(' ');

export interface GraduateJourneyProps {
  title: string;
  recordLabel: string;
  stages: JourneyStage[];
}

/**
 * The research journey as connected stages.
 * It steps through each stage on its own until the visitor hovers or clicks a stage.
 */
export function GraduateJourney({ title, recordLabel, stages }: GraduateJourneyProps) {
  const currentIndex = Math.max(stages.findIndex((stage) => stage.status === 'current'), 0);
  const [selected, setSelected] = useState(currentIndex);
  const [autoPlay, setAutoPlay] = useState(true);
  const stage = stages[selected];

  useEffect(() => {
    if (!autoPlay || stages.length < 2) return;
    const timer = window.setInterval(() => setSelected((index) => (index + 1) % stages.length), AUTO_PLAY_MS);
    return () => window.clearInterval(timer);
  }, [autoPlay, stages.length]);

  const choose = (index: number) => {
    setAutoPlay(false);
    setSelected(index);
  };

  if (!stage) return null;
  const badge = STATUS_BADGE[stage.status];

  return (
    <div
      onMouseEnter={() => setAutoPlay(false)}
      className="relative w-full overflow-hidden rounded-lg border border-surface/80 bg-surface/70 p-5 shadow-md backdrop-blur-sm sm:p-6"
    >
      <div aria-hidden="true" className="absolute -top-16 -right-16 size-56 rounded-full bg-accent/10" />
      <div aria-hidden="true" className="absolute -bottom-20 -left-16 size-48 rounded-full bg-primary/5" />

      <p className="relative text-micro font-semibold tracking-wider text-primary uppercase">{title}</p>

      <div className="relative mt-4 h-56 sm:mt-8 sm:h-60">
        <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full">
          <polyline
            points={toPoints(stages, stages.length)}
            fill="none"
            stroke="var(--color-border-strong)"
            strokeWidth="2"
            vectorEffect="non-scaling-stroke"
          />
          <polyline
            points={toPoints(stages, currentIndex + 1)}
            fill="none"
            stroke="var(--color-accent)"
            strokeWidth="2.5"
            vectorEffect="non-scaling-stroke"
          />
          <polyline
            points={toPoints(stages, stages.length)}
            fill="none"
            stroke="var(--color-primary)"
            strokeWidth="2"
            strokeDasharray="4 12"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
            className="animate-flow"
          />
        </svg>

        <ol className="absolute inset-0">
          {stages.map((item, index) => {
            const { x, y } = positionOf(index, stages.length);
            const isTop = y === ROW_TOP;
            const isSelected = index === selected;

            return (
              <li
                key={item.step}
                className="absolute -translate-x-1/2 -translate-y-1/2"
                style={{ left: `${x}%`, top: `${y}%` }}
              >
                <button
                  type="button"
                  onClick={() => choose(index)}
                  aria-pressed={isSelected}
                  aria-label={`Stage ${item.step}: ${item.label}`}
                  className={cn(
                    'relative flex size-10 cursor-pointer items-center justify-center rounded-full text-caption font-semibold text-on-dark shadow-md sm:size-12',
                    'transition-[transform,background-color,box-shadow] duration-300 ease-standard hover:scale-110',
                    isSelected
                      ? 'scale-110 bg-primary ring-4 ring-primary/20'
                      : 'bg-brand-navy dark:bg-surface-muted',
                  )}
                >
                  {item.status === 'current' && (
                    <span aria-hidden="true" className="absolute inset-0 animate-pulse-ring rounded-full bg-primary" />
                  )}
                  <span className="relative">{item.step}</span>
                </button>
                <span
                  className={cn(
                    'pointer-events-none absolute left-1/2 flex w-20 -translate-x-1/2 flex-col items-center text-center sm:w-24',
                    isTop ? 'bottom-full mb-2' : 'top-full mt-2',
                  )}
                >
                  <span className={cn('text-micro font-semibold sm:text-caption', isSelected ? 'text-primary' : 'text-fg')}>
                    {item.label}
                  </span>
                  <span className="hidden text-micro leading-tight text-fg-subtle sm:block">{item.caption}</span>
                </span>
              </li>
            );
          })}
        </ol>
      </div>

      <div
        key={stage.step}
        aria-live="polite"
        className="relative mt-4 flex animate-pop-in flex-col gap-2 rounded-md border border-border border-l-4 border-l-primary bg-surface p-4 shadow-sm"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-micro font-semibold tracking-wider text-fg-subtle uppercase">{recordLabel}</p>
          <StatusBadge tone={badge.tone} size="sm" dot pulse={stage.status === 'current'}>
            {badge.label}
          </StatusBadge>
        </div>
        <p className="text-body font-semibold text-fg">
          Stage {stage.step} · {stage.label}
        </p>
        <p className="text-caption text-fg-muted">{stage.summary}</p>
        <p className="text-caption text-fg-subtle">
          Action owner: <span className="font-medium text-fg">{stage.owner}</span>
        </p>
      </div>

      <div className="relative mt-3 flex justify-center gap-1.5" aria-hidden="true">
        {stages.map((item, index) => (
          <span
            key={item.step}
            className={cn(
              'h-1.5 rounded-pill transition-all duration-300',
              index === selected ? 'w-5 bg-primary' : 'w-1.5 bg-border-strong',
            )}
          />
        ))}
      </div>
    </div>
  );
}
