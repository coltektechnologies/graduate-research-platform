export interface DiscoverVisualProps {
  title: string;
  caption: string;
}

/* Book spines: x position, top and height of each. */
const BOOKS = [
  { x: 144, y: 194, h: 348 },
  { x: 200, y: 160, h: 382 },
  { x: 268, y: 224, h: 318 },
  { x: 330, y: 184, h: 358 },
  { x: 402, y: 242, h: 300 },
];

/** Repository hero illustration: shelved theses and a magnifier searching them. */
export function DiscoverVisual({ title, caption }: DiscoverVisualProps) {
  return (
    <figure className="overflow-hidden rounded-xl border border-illus-line bg-illus-canvas shadow-sm">
      <svg viewBox="0 0 1176 760" role="img" aria-label={title} className="block h-auto w-full">
        <text x={84} y={86} className="fill-fg text-[38px] font-semibold">
          {title}
        </text>
        <text x={1146} y={136} textAnchor="end" className="fill-fg-muted text-[24px]">
          {caption}
        </text>

        <rect x={88} y={150} width={440} height={494} rx={44} className="fill-illus-card stroke-illus-line" strokeWidth={4} />

        {BOOKS.map((book, index) => (
          <g
            key={book.x}
            style={{ animationDelay: `${200 + index * 110}ms`, transformOrigin: `${book.x}px 542px` }}
            className="animate-grow-up"
          >
            <rect x={book.x} y={book.y} width={book.x === 200 ? 56 : 44} height={book.h} rx={10} className="fill-illus-ink" />
            <rect x={book.x} y={book.y + 22} width={book.x === 200 ? 56 : 44} height={16} className="fill-accent" />
          </g>
        ))}

        <g style={{ animationDelay: '900ms', transformOrigin: '200px 620px' }} className="animate-node-in">
          <circle cx={200} cy={620} r={42} className="fill-illus-green" />
          <path d="M182 620 L196 634 L220 606" fill="none" stroke="var(--color-on-dark)" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
        </g>

        <g className="animate-scan">
          <path d="M840 470 L1000 630" stroke="var(--color-illus-ink)" strokeWidth={38} strokeLinecap="round" />
          <circle cx={714} cy={350} r={168} className="fill-illus-card" stroke="var(--color-accent)" strokeWidth={28} />
          <rect x={632} y={260} width={160} height={196} rx={18} className="fill-illus-canvas stroke-illus-line" strokeWidth={4} />
          {[300, 335, 370, 405].map((y, index) => (
            <rect key={y} x={660} y={y} width={[104, 84, 96, 64][index]} height={12} rx={2} className="fill-accent/60" />
          ))}
        </g>
      </svg>
    </figure>
  );
}
