import type { JourneyNode } from '@/features/platform/website/types';

export interface JourneyMapProps {
  title: string;
  nodes: JourneyNode[];
  record: { title: string; text: string; badge: string };
}

/* Where each stop sits and where its label goes, in drawing units. */
const STOPS = [
  { x: 172, y: 348, labelY: 440 },
  { x: 380, y: 459, labelY: 352 },
  { x: 608, y: 320, labelY: 432 },
  { x: 836, y: 476, labelY: 376 },
  { x: 1040, y: 356, labelY: 460 },
];

/** Home hero illustration: five stages along one line, then the shared research record. */
export function JourneyMap({ title, nodes, record }: JourneyMapProps) {
  return (
    <figure className="overflow-hidden rounded-xl border border-illus-line bg-illus-canvas shadow-sm">
      <svg viewBox="0 0 1172 884" role="img" aria-label={title} className="block h-auto w-full">
        <circle cx={1010} cy={150} r={310} className="animate-float fill-accent-soft" />
        <circle cx={100} cy={790} r={215} className="fill-primary-soft/70" />

        <text x={68} y={88} className="fill-primary text-[24px] font-semibold tracking-[0.06em] uppercase">
          {title}
        </text>

        <path d="M117 368 H1100" pathLength={1} strokeWidth={9} strokeLinecap="round" className="draw-path stroke-illus-line" fill="none" />

        {nodes.slice(0, STOPS.length).map((node, index) => {
          const stop = STOPS[index]!;
          return (
            <g key={node.step}>
              <g style={{ animationDelay: `${300 + index * 140}ms`, transformOrigin: `${stop.x}px ${stop.y}px` }} className="animate-node-in">
                {node.highlight && (
                  <circle cx={stop.x} cy={stop.y} r={55} style={{ transformOrigin: `${stop.x}px ${stop.y}px` }} className="animate-pulse-ring fill-primary" />
                )}
                <circle cx={stop.x} cy={stop.y} r={55} className={node.highlight ? 'fill-primary' : 'fill-illus-night'} />
                <text x={stop.x} y={stop.y + 9} textAnchor="middle" className="fill-on-dark text-[26px] font-semibold">
                  {node.step}
                </text>
              </g>
              <g style={{ animationDelay: `${450 + index * 140}ms` }} className="animate-fade-in [animation-fill-mode:both]">
                <text x={stop.x} y={stop.labelY} textAnchor="middle" className="fill-fg text-[26px] font-semibold">
                  {node.label}
                </text>
                <text x={stop.x} y={stop.labelY + 36} textAnchor="middle" className="fill-fg-muted text-[22px]">
                  {node.caption}
                </text>
              </g>
            </g>
          );
        })}

        <g style={{ animationDelay: '900ms' }} className="animate-rise">
          <rect x={68} y={668} width={1034} height={142} rx={34} className="fill-illus-card stroke-illus-line" strokeWidth={3} />
          <rect x={68} y={668} width={14} height={142} rx={7} className="fill-primary" />
          <text x={116} y={728} className="fill-fg text-[26px] font-semibold uppercase">
            {record.title}
          </text>
          <text x={116} y={772} className="fill-fg-muted text-[22px]">
            {record.text}
          </text>
          <rect x={860} y={702} width={196} height={52} rx={26} className="fill-primary-soft" />
          <text x={958} y={736} textAnchor="middle" className="fill-primary text-[22px] font-semibold uppercase">
            {record.badge}
          </text>
        </g>
      </svg>

    </figure>
  );
}
