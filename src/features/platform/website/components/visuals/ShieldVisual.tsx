export interface ShieldVisualProps {
  /** Four labels: top left, top right, bottom left, bottom right. Each is [title, caption]. */
  boxes: [string, string][];
}

const BOXES = [
  { x: 70, y: 168, w: 224, line: 'M294 245 H390' },
  { x: 802, y: 174, w: 224, line: 'M706 245 H802' },
  { x: 96, y: 492, w: 252, line: 'M348 573 H444' },
  { x: 756, y: 492, w: 252, line: 'M652 573 H756' },
];

/** Security hero illustration: a locked shield with the four boundaries around it. */
export function ShieldVisual({ boxes }: ShieldVisualProps) {
  return (
    <figure className="overflow-hidden rounded-xl shadow-md">
      <svg viewBox="0 0 1096 780" role="img" aria-label={boxes.map((box) => box.join(' ')).join(', ')} className="block h-auto w-full">
        <defs>
          <linearGradient id="shield-canvas" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="var(--color-illus-night)" />
            <stop offset="1" stopColor="var(--color-illus-night-deep)" />
          </linearGradient>
          <linearGradient id="shield-fill" x1="0" x2="1">
            <stop offset="0" stopColor="var(--color-illus-shield)" />
            <stop offset="1" stopColor="var(--color-illus-mint)" />
          </linearGradient>
        </defs>

        <rect width={1096} height={780} fill="url(#shield-canvas)" />

        <g style={{ transformOrigin: '548px 380px' }} className="animate-node-in">
          <path
            d="M548 92 C640 140 700 155 760 165 V350 C760 500 660 600 548 660 C436 600 336 500 336 350 V165 C396 155 456 140 548 92 Z"
            fill="url(#shield-fill)"
            stroke="var(--color-illus-glow)"
            strokeWidth={10}
          />
          <path
            d="M548 92 C640 140 700 155 760 165 V350 C760 500 660 600 548 660 C436 600 336 500 336 350 V165 C396 155 456 140 548 92 Z"
            fill="none"
            stroke="var(--color-illus-edge)"
            strokeWidth={24}
            className="animate-glow"
            strokeOpacity={0.25}
          />
          <g className="animate-bob">
            <path d="M500 320 V280 A48 48 0 0 1 596 280 V320" fill="none" stroke="var(--color-on-dark)" strokeWidth={26} strokeLinecap="round" />
          </g>
          <rect x={476} y={312} width={144} height={130} rx={28} fill="var(--color-illus-night)" />
          <circle cx={548} cy={373} r={20} fill="var(--color-on-dark)" />
        </g>

        {BOXES.map((box, index) => (
          <path
            key={box.line}
            d={box.line}
            pathLength={1}
            stroke="var(--color-illus-edge)"
            strokeOpacity={0.6}
            strokeWidth={8}
            className="draw-path"
            style={{ animationDelay: `${500 + index * 150}ms` }}
          />
        ))}

        {BOXES.map((box, index) => {
          const [title = '', caption = ''] = boxes[index] ?? [];
          return (
            <g key={title} style={{ animationDelay: `${300 + index * 140}ms` }} className="animate-fade-in [animation-fill-mode:both]">
              <rect
                x={box.x}
                y={box.y}
                width={box.w}
                height={156}
                rx={30}
                fill="var(--color-illus-night-card)"
                stroke="var(--color-illus-edge)"
                strokeWidth={4}
              />
              <text x={box.x + box.w / 2} y={box.y + 66} textAnchor="middle" fill="var(--color-illus-on-night)" className="text-[28px] font-semibold">
                {title}
              </text>
              <text x={box.x + box.w / 2} y={box.y + 108} textAnchor="middle" fill="var(--color-illus-on-night)" className="text-[24px]">
                {caption}
              </text>
            </g>
          );
        })}
      </svg>
    </figure>
  );
}
