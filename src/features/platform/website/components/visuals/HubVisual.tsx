import { Icon, type IconName } from '@/shared/components/icons';
import { cn } from '@/shared/utils/cn';
import type { HubNode } from '@/features/platform/website/types';

export interface HubVisualProps {
  centre: HubNode;
  nodes: HubNode[];
  /** Navy card version. */
  dark?: boolean;
}

const CORNERS = ['top-0 left-0', 'top-0 right-0', 'bottom-0 left-0', 'bottom-0 right-0'];

function NodeBox({ node, dark, className }: { node: HubNode; dark: boolean; className?: string }) {
  return (
    <div
      className={cn(
        'absolute flex w-28 items-center gap-2 rounded-sm border px-2.5 py-2 text-micro font-semibold shadow-sm transition-transform duration-300 hover:scale-105 sm:w-32',
        dark ? 'border-on-dark/20 bg-on-dark/5 text-on-dark' : 'border-border bg-surface text-fg',
        className,
      )}
    >
      <Icon name={node.icon} size="sm" className={dark ? 'text-accent' : 'text-primary'} />
      <span className="truncate">{node.label}</span>
    </div>
  );
}

function CentreIcon({ icon, dark }: { icon: IconName; dark: boolean }) {
  return (
    <span
      className={cn(
        'relative inline-flex size-20 animate-float items-center justify-center rounded-lg shadow-lg sm:size-24',
        dark ? 'bg-accent text-brand-navy' : 'bg-brand-navy text-on-dark',
      )}
    >
      <span aria-hidden="true" className="absolute inset-0 animate-pulse-ring rounded-lg bg-accent/40" />
      <Icon name={icon} size="xl" className="relative" />
    </span>
  );
}

/** One central item linked to four surrounding items. */
export function HubVisual({ centre, nodes, dark = false }: HubVisualProps) {
  return (
    <div
      className={cn(
        'relative mx-auto aspect-[4/3] w-full max-w-md overflow-hidden rounded-lg p-4 shadow-md',
        dark ? 'bg-brand-navy' : 'border border-surface/80 bg-surface/70 backdrop-blur-sm',
      )}
    >
      <div className="relative size-full">
        <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full">
          {[
            [18, 12],
            [82, 12],
            [18, 88],
            [82, 88],
          ].map(([x, y]) => (
            <line
              key={`${x}-${y}`}
              x1="50"
              y1="50"
              x2={x}
              y2={y}
              stroke={dark ? 'var(--color-accent)' : 'var(--color-primary)'}
              strokeWidth="1.5"
              strokeDasharray="4 8"
              vectorEffect="non-scaling-stroke"
              className="animate-flow opacity-60"
            />
          ))}
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <CentreIcon icon={centre.icon} dark={dark} />
        </div>
        {nodes.slice(0, CORNERS.length).map((node, index) => (
          <NodeBox key={node.label} node={node} dark={dark} className={CORNERS[index]} />
        ))}
      </div>
    </div>
  );
}
