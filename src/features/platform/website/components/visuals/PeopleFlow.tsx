import type { ReactNode } from 'react';

export interface PeopleFlowProps {
  /** Labels for the four tiles, in order: student, supervisor, office, repository. */
  labels: [string, string, string, string];
}

interface Tile {
  x: number;
  y: number;
  size: number;
  labelY: number;
  glyph: ReactNode;
}

const person = (cx: number, top: number) => (
  <>
    <circle cx={cx} cy={top + 32} r={30} />
    <path d={`M${cx - 58} ${top + 136} C${cx - 52} ${top + 76} ${cx - 30} ${top + 62} ${cx} ${top + 62} C${cx + 30} ${top + 62} ${cx + 52} ${top + 76} ${cx + 58} ${top + 136} Z`} />
  </>
);

const TILES: Tile[] = [
  { x: 55, y: 200, size: 225, labelY: 470, glyph: person(167, 228) },
  { x: 300, y: 85, size: 225, labelY: 352, glyph: person(412, 112) },
  {
    x: 547,
    y: 290,
    size: 225,
    labelY: 560,
    glyph: (
      <>
        <rect x={597} y={338} width={125} height={88} rx={14} />
        <rect x={617} y={358} width={84} height={10} rx={2} className="fill-illus-line" />
        <rect x={617} y={377} width={64} height={10} rx={2} className="fill-illus-line" />
        <rect x={617} y={396} width={76} height={10} rx={2} className="fill-illus-line" />
      </>
    ),
  },
  {
    x: 793,
    y: 145,
    size: 185,
    labelY: 412,
    glyph: (
      <>
        <path d="M818 196 L885 160 L952 196 Z" className="fill-accent" />
        <rect x={828} y={196} width={114} height={72} />
        <rect x={846} y={210} width={12} height={44} className="fill-illus-line" />
        <rect x={879} y={210} width={12} height={44} className="fill-illus-line" />
        <rect x={912} y={210} width={12} height={44} className="fill-illus-line" />
      </>
    ),
  },
];

/** Product hero illustration: the people and offices one research case passes through. */
export function PeopleFlow({ labels }: PeopleFlowProps) {
  return (
    <figure className="overflow-hidden rounded-xl border border-illus-line bg-illus-canvas shadow-sm">
      <svg viewBox="0 0 1036 600" role="img" aria-label={labels.join(', ')} className="block h-auto w-full">
        <defs>
          <linearGradient id="people-flow-wave" x1="0" x2="1">
            <stop offset="0" stopColor="var(--color-accent)" />
            <stop offset="1" stopColor="var(--color-illus-sky)" />
          </linearGradient>
        </defs>

        <path
          d="M250 300 C330 330 360 420 440 360 C520 300 560 190 660 170 C740 155 790 220 820 240"
          pathLength={1}
          fill="none"
          stroke="url(#people-flow-wave)"
          strokeWidth={22}
          strokeLinecap="round"
          className="draw-path"
        />

        {TILES.map((tile, index) => (
          <g
            key={labels[index]}
            style={{ animationDelay: `${200 + index * 160}ms`, transformOrigin: `${tile.x + tile.size / 2}px ${tile.y + tile.size / 2}px` }}
            className="animate-node-in"
          >
            <g style={{ animationDelay: `${index * 0.6}s` }} className="animate-float">
              <rect
                x={tile.x}
                y={tile.y}
                width={tile.size}
                height={tile.size}
                rx={28}
                className="fill-illus-card stroke-illus-line"
                strokeWidth={4}
              />
              <g className="fill-illus-ink">{tile.glyph}</g>
              <circle
                cx={tile.x + tile.size / 2}
                cy={tile.y + tile.size - 34}
                r={19}
                className="fill-illus-gold"
              />
            </g>
            <text x={tile.x + tile.size / 2} y={tile.labelY} textAnchor="middle" className="fill-fg text-[26px] font-semibold">
              {labels[index]}
            </text>
          </g>
        ))}
      </svg>
    </figure>
  );
}
