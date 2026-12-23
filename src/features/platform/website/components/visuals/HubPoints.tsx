import type { HubPoint } from '@/features/platform/website/types';

export interface HubPointsProps {
  /** Overline, one entry per line. */
  title: string[];
  centre: string;
  /** Four points: top left, top right, bottom left, bottom right. */
  points: HubPoint[];
}

/* Card position, dot colour and connector for each point, in drawing units. */
const CARDS = [
  { x: 58, y: 186, dot: 'fill-primary', line: 'M312 255 H416' },
  { x: 812, y: 186, dot: 'fill-illus-teal', line: 'M740 255 H844' },
  { x: 54, y: 558, dot: 'fill-primary', line: 'M312 629 H416' },
  { x: 812, y: 558, dot: 'fill-illus-teal', line: 'M740 629 H844' },
];
const CARD_W = 287;
const CARD_H = 141;

/** For-universities hero illustration: the institution in the centre, four areas of control around it. */
export function HubPoints({ title, centre, points }: HubPointsProps) {
  return (
    <figure className="overflow-hidden rounded-xl border border-illus-line bg-illus-canvas shadow-sm">
      <svg viewBox="0 0 1156 780" role="img" aria-label={`${centre}: ${points.map((point) => point.title).join(', ')}`} className="block h-auto w-full">
        <circle cx={1000} cy={140} r={280} className="animate-float fill-accent-soft" />

        {title.map((line, index) => (
          <text key={line} x={60} y={76 + index * 24} className="fill-primary text-[20px] font-semibold tracking-[0.04em] uppercase">
            {line}
          </text>
        ))}

        {CARDS.map((card, index) => (
          <path
            key={card.line}
            d={card.line}
            pathLength={1}
            strokeWidth={4}
            style={{ animationDelay: `${500 + index * 120}ms` }}
            className="draw-path stroke-illus-line"
            fill="none"
          />
        ))}

        <g style={{ transformOrigin: '578px 373px' }} className="animate-node-in">
          <rect x={389} y={225} width={379} height={297} rx={44} className="fill-illus-card stroke-illus-line" strokeWidth={3} />
          <g className="animate-bob">
            <rect x={484} y={276} width={188} height={28} rx={14} className="fill-primary" />
            <rect x={512} y={320} width={132} height={116} rx={20} className="fill-illus-night" />
            {[532, 572, 612].map((x) => (
              <rect key={x} x={x} y={340} width={16} height={76} rx={4} className="fill-on-dark" />
            ))}
          </g>
          <text x={548} y={484} textAnchor="middle" className="fill-fg text-[24px] font-semibold uppercase">
            {centre}
          </text>
        </g>

        {CARDS.map((card, index) => {
          const point = points[index];
          if (!point) return null;
          return (
            <g
              key={point.title}
              style={{ animationDelay: `${250 + index * 120}ms`, transformOrigin: `${card.x + CARD_W / 2}px ${card.y + CARD_H / 2}px` }}
              className="animate-node-in"
            >
              <rect x={card.x} y={card.y} width={CARD_W} height={CARD_H} rx={30} className="fill-illus-card stroke-illus-line" strokeWidth={3} />
              <circle cx={card.x + 42} cy={card.y + 46} r={12} className={card.dot} />
              <text x={card.x + 70} y={card.y + 54} className="fill-fg text-[26px] font-semibold">
                {point.title}
              </text>
              <text x={card.x + 70} y={card.y + 90} className="fill-fg-muted text-[18px]">
                {point.caption}
              </text>
            </g>
          );
        })}
      </svg>

    </figure>
  );
}
