import { cn } from '@/shared/utils/cn';
import type { IconStep, JourneyGlyph } from '@/features/platform/website/types';
import { TONE_FILL } from './tones';

export interface JourneyIconsProps {
  title: string;
  text: string;
  steps: IconStep[];
}

/* Centre of each circle along the row, in drawing units. */
const CENTRES = [124, 328, 532, 736, 924];
const ROW_Y = 242;
const OUTER = 63;
const INNER = 49;

/** White shape inside a circle. Lines take the circle colour. */
function Glyph({ glyph, x, y, tone }: { glyph: JourneyGlyph; x: number; y: number; tone: string }) {
  if (glyph === 'house') {
    return (
      <g className="fill-on-dark">
        <path d={`M${x} ${y - 37} L${x + 28} ${y - 20} H${x - 28} Z`} />
        <rect x={x - 23} y={y - 21} width={46} height={39} />
      </g>
    );
  }
  if (glyph === 'card') {
    return (
      <g>
        <rect x={x - 26} y={y - 22} width={52} height={40} className="fill-on-dark" />
        <rect x={x - 16} y={y - 14} width={26} height={6} className={tone} />
        <rect x={x - 16} y={y - 2} width={18} height={6} className={tone} />
      </g>
    );
  }
  return (
    <g>
      <rect x={x - 22} y={y - 28} width={44} height={56} className="fill-on-dark" />
      <rect x={x - 14} y={y - 18} width={28} height={6} className={tone} />
      <rect x={x - 14} y={y - 4} width={28} height={6} className={tone} />
      <rect x={x - 14} y={y + 10} width={20} height={6} className={tone} />
    </g>
  );
}

/** How-it-works hero illustration: one coloured stop per stage, joined in a row. */
export function JourneyIcons({ title, text, steps }: JourneyIconsProps) {
  const shown = steps.slice(0, CENTRES.length);

  return (
    <figure className="overflow-hidden rounded-xl border border-illus-line bg-illus-canvas shadow-sm">
      <svg viewBox="0 0 1036 400" role="img" aria-label={`${title}: ${shown.map((step) => step.label).join(', ')}`} className="block h-auto w-full">
        <defs>
          <linearGradient id="journey-icons-canvas" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="var(--color-illus-canvas)" />
            <stop offset="1" stopColor="var(--color-accent-soft)" />
          </linearGradient>
        </defs>
        <rect width={1036} height={400} fill="url(#journey-icons-canvas)" />

        <text x={56} y={84} className="fill-fg text-[34px] font-semibold tracking-[-0.01em]">
          {title}
        </text>
        <text x={56} y={130} className="fill-fg-muted text-[22px]">
          {text}
        </text>

        {shown.slice(1).map((step, index) => {
          const from = CENTRES[index]! + OUTER;
          const to = CENTRES[index + 1]! - OUTER;
          const last = index === shown.length - 2;
          return (
            <rect
              key={step.label}
              x={from}
              y={ROW_Y - 8}
              width={to - from}
              height={16}
              style={{ animationDelay: `${350 + index * 160}ms`, transformOrigin: `${from}px ${ROW_Y}px` }}
              className={cn('animate-grow-x', last ? 'fill-illus-line' : 'fill-illus-teal')}
            />
          );
        })}

        {shown.map((step, index) => {
          const x = CENTRES[index]!;
          const tone = TONE_FILL[step.tone];
          return (
            <g key={step.label} style={{ animationDelay: `${200 + index * 160}ms`, transformOrigin: `${x}px ${ROW_Y}px` }} className="animate-node-in">
              <circle cx={x} cy={ROW_Y} r={OUTER} className="fill-illus-card" />
              <g style={{ animationDelay: `${index * 0.45}s` }} className="animate-bob">
                <circle cx={x} cy={ROW_Y} r={INNER} className={tone} />
                <Glyph glyph={step.glyph} x={x} y={ROW_Y} tone={tone} />
              </g>
              <text x={x} y={ROW_Y + 100} textAnchor="middle" className="fill-fg text-[22px] font-semibold">
                {step.label}
              </text>
            </g>
          );
        })}
      </svg>

    </figure>
  );
}
