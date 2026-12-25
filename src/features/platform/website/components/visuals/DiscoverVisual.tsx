import { motion } from 'motion/react';
import { EASE_OUT } from '../motion/presets';

/** x, width, height, spine colour and band colour of each book on the shelf. */
const BOOKS: [number, number, number, string, string][] = [
  [28, 32, 158, 'fill-illus-ink', 'fill-illus-teal'],
  [64, 26, 132, 'fill-primary', 'fill-illus-card'],
  [94, 36, 176, 'fill-illus-ink', 'fill-illus-gold'],
  [134, 28, 148, 'fill-illus-teal', 'fill-illus-ink'],
  [166, 32, 118, 'fill-neutral', 'fill-illus-teal'],
  [202, 24, 166, 'fill-illus-ink', 'fill-illus-teal'],
  [230, 28, 140, 'fill-illus-gold', 'fill-illus-ink'],
];
const SHELF = 222;

/** Repository hero picture: a shelf of archived theses and a magnifying glass over one record. */
export function DiscoverVisual({ title, caption, label }: { title: string; caption: string; label: string }) {
  return (
    <figure className="flex flex-col gap-4 rounded-xl border border-illus-line bg-surface p-5 shadow-lg sm:p-7">
      <figcaption className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <span className="text-lg font-semibold text-fg">{title}</span>
        <span className="type-caption text-fg-subtle">{caption}</span>
      </figcaption>
      <svg viewBox="0 0 520 280" role="img" aria-label={label} className="h-auto w-full">
        <rect x="10" y="12" width="262" height="256" rx="18" className="fill-illus-canvas stroke-illus-line" />
        {BOOKS.map(([x, width, height, spine, band], index) => (
          <motion.g
            key={x}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 + index * 0.08, duration: 0.45, ease: EASE_OUT }}
          >
            <rect x={x} y={SHELF - height} width={width} height={height} rx="5" className={spine} />
            <rect x={x} y={SHELF - height + 16} width={width} height="9" className={band} />
            <rect x={x + 7} y={SHELF - height + 38} width={width - 14} height="4" rx="2" className="fill-illus-card" opacity=".45" />
            <rect x={x + 7} y={SHELF - height + 48} width={width - 20} height="4" rx="2" className="fill-illus-card" opacity=".3" />
          </motion.g>
        ))}
        <rect x="20" y={SHELF} width="242" height="8" rx="4" className="fill-illus-ink" />
        <motion.g initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 1.1, type: 'spring', stiffness: 400, damping: 16 }} style={{ originX: '48px', originY: '248px' }}>
          <circle cx="48" cy="248" r="15" className="fill-success" />
          <path d="M41 248l5 5 9-10" fill="none" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" className="stroke-illus-card" />
        </motion.g>
        <motion.g initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.7, duration: 0.6, ease: EASE_OUT }}>
          <line x1="433" y1="193" x2="488" y2="250" strokeWidth="20" strokeLinecap="round" className="stroke-illus-ink" />
          <circle cx="380" cy="138" r="80" strokeWidth="16" className="fill-hero-panel stroke-illus-teal" />
          <rect x="343" y="94" width="74" height="90" rx="9" strokeWidth="2" className="fill-illus-card stroke-illus-line" />
          <rect x="355" y="110" width="50" height="6" rx="3" className="fill-illus-teal" />
          <rect x="355" y="124" width="50" height="5" rx="2.5" className="fill-illus-teal" opacity=".4" />
          <rect x="355" y="136" width="36" height="5" rx="2.5" className="fill-illus-teal" opacity=".4" />
          <rect x="355" y="148" width="44" height="5" rx="2.5" className="fill-illus-teal" opacity=".4" />
          <rect x="355" y="164" width="22" height="9" rx="4.5" className="fill-success" opacity=".35" />
        </motion.g>
      </svg>
    </figure>
  );
}
