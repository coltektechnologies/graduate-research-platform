import { useEffect, useState } from 'react';
import { cn } from '@/shared/utils/cn';

const STEP_MS = 1400;

export interface JourneyStripProps {
  title: string;
  text?: string;
  steps: string[];
  /** Navy card version. */
  dark?: boolean;
}

/** Row of steps; a highlight moves from one step to the next. */
export function JourneyStrip({ title, text, steps, dark = false }: JourneyStripProps) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (steps.length < 2) return;
    const timer = window.setInterval(() => setActive((index) => (index + 1) % steps.length), STEP_MS);
    return () => window.clearInterval(timer);
  }, [steps.length]);

  return (
    <div
      className={cn(
        'mx-auto w-full max-w-md rounded-lg p-5 shadow-md sm:p-6',
        dark ? 'bg-brand-navy text-on-dark' : 'border border-surface/80 bg-surface/70 backdrop-blur-sm',
      )}
    >
      <p className={cn('text-body font-semibold', dark ? 'text-on-dark' : 'text-fg')}>{title}</p>
      {text && <p className={cn('mt-1 text-caption', dark ? 'text-on-dark/70' : 'text-fg-muted')}>{text}</p>}
      <ol className="mt-6 flex items-start justify-between">
        {steps.map((step, index) => (
          <li key={step} className="relative flex flex-1 flex-col items-center gap-2">
            {index > 0 && (
              <span
                aria-hidden="true"
                className={cn(
                  'absolute top-4 right-1/2 h-0.5 w-full transition-colors duration-500',
                  index <= active ? 'bg-accent' : dark ? 'bg-on-dark/20' : 'bg-border',
                )}
              />
            )}
            <span
              className={cn(
                'relative inline-flex size-8 items-center justify-center rounded-full border-2 text-micro font-semibold transition-all duration-500',
                index < active && 'border-accent bg-accent text-on-dark',
                index === active && 'scale-110 border-primary bg-primary text-on-dark ring-4 ring-primary/20',
                index > active && (dark ? 'border-on-dark/30 bg-brand-navy text-on-dark/70' : 'border-border-strong bg-surface text-fg-muted'),
              )}
            >
              {index + 1}
            </span>
            <span className={cn('text-center text-micro font-medium', dark ? 'text-on-dark/80' : 'text-fg-muted')}>{step}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
