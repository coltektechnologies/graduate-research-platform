import { cn } from '@/shared/utils/cn';

export interface MissionCardProps {
  overline: string;
  statement: string;
  /** Stops along the line; the last one is shown in gold. */
  steps: string[];
}

/** About hero illustration: why the product exists, with the people a case passes through. */
export function MissionCard({ overline, statement, steps }: MissionCardProps) {
  return (
    <figure className="relative overflow-hidden rounded-xl bg-illus-night p-6 text-on-dark shadow-md sm:p-8 dark:border dark:border-border">
      <div aria-hidden="true" className="absolute -top-24 -right-20 size-72 animate-float rounded-full bg-illus-night-card" />
      <figcaption className="relative flex flex-col gap-3">
        <span className="type-overline text-illus-glow">{overline}</span>
        <span className="max-w-lg type-section text-on-dark sm:type-statement">{statement}</span>
      </figcaption>

      <ol className="relative mt-8 flex items-start justify-between">
        <span aria-hidden="true" className="absolute inset-x-[8%] top-2.5 h-1 origin-left animate-grow-x rounded-pill bg-illus-night-card" />
        {steps.map((step, index) => {
          const last = index === steps.length - 1;
          return (
            <li key={step} className="relative flex flex-1 flex-col items-center gap-2 text-center">
              <span
                style={{ animationDelay: `${400 + index * 140}ms` }}
                className={cn('relative size-6 animate-node-in rounded-full', last ? 'bg-illus-gold' : 'bg-accent')}
              >
                {last && <span aria-hidden="true" className="absolute inset-0 animate-pulse-ring rounded-full bg-illus-gold" />}
              </span>
              <span className="type-caption text-on-dark/90 sm:type-label">{step}</span>
            </li>
          );
        })}
      </ol>
    </figure>
  );
}
