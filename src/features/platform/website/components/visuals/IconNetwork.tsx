import { Icon } from '@/shared/components/icons';
import { cn } from '@/shared/utils/cn';
import type { HubNode } from '@/features/platform/website/types';

/** Tiles of the people and places involved, joined by a moving dashed line. */
export function IconNetwork({ nodes }: { nodes: HubNode[] }) {
  return (
    <div className="relative mx-auto w-full max-w-md rounded-lg border border-surface/80 bg-surface/70 p-6 shadow-md backdrop-blur-sm sm:p-8">
      <svg aria-hidden="true" viewBox="0 0 100 40" preserveAspectRatio="none" className="absolute inset-x-6 top-1/2 h-16 w-[calc(100%-3rem)] -translate-y-1/2">
        <path
          d="M0 30 C 20 0, 30 0, 50 20 S 80 40, 100 10"
          fill="none"
          stroke="var(--color-accent)"
          strokeWidth="2.5"
          strokeDasharray="4 10"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          className="animate-flow"
        />
      </svg>
      <ul className="relative grid grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-3">
        {nodes.map((node, index) => (
          <li
            key={node.label}
            style={{ animationDelay: `${index * 400}ms` }}
            className={cn('flex animate-float flex-col items-center gap-2', index % 2 === 1 && 'sm:translate-y-6')}
          >
            <span className="inline-flex size-14 items-center justify-center rounded-md border border-border bg-surface text-brand-navy shadow-sm transition-transform duration-300 hover:scale-110 dark:text-fg">
              <Icon name={node.icon} size="lg" />
            </span>
            <span className="text-center text-micro font-semibold text-fg">{node.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
