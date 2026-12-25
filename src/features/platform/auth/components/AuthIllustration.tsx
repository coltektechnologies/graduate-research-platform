import { AUTH_TEXT } from '../content/auth';

const CHECK = 'fill-none stroke-auth-panel [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:3]';

/** A thesis travelling through review, examination and defense to graduation. Drawn for the dark brand panel. */
export function AuthIllustration({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 560 330" role="img" aria-label={AUTH_TEXT.illustrationLabel} className={className}>
      <defs>
        <linearGradient id="auth-page" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#e6eef6" />
        </linearGradient>
      </defs>
      <circle cx="280" cy="170" r="150" fill="#10304f" />
      <circle cx="280" cy="170" r="104" fill="#143a5e" />
      <path d="M40 285 C 140 285, 150 215, 250 215 S 380 150, 520 120" fill="none" stroke="#2c5a84" strokeWidth="3" strokeDasharray="2 10" strokeLinecap="round" />

      {/* Stages: two done, one in progress, one ahead. */}
      <circle cx="40" cy="285" r="15" className="fill-brand-teal" />
      <path d="M33 285l5 5 9-10" className={CHECK} />
      <circle cx="150" cy="246" r="15" className="fill-brand-teal" />
      <path d="M143 246l5 5 9-10" className={CHECK} />
      <circle cx="400" cy="160" r="15" fill="#1e4c76" strokeWidth="3" className="stroke-brand-teal" />
      <circle cx="520" cy="120" r="15" fill="#1e4c76" stroke="#3e6e99" strokeWidth="3" />

      {/* The thesis page, with an approval mark. */}
      <g transform="rotate(-6 245 160)">
        <rect x="198" y="72" width="150" height="196" rx="8" fill="#0a1f35" opacity="0.35" />
        <rect x="190" y="62" width="150" height="196" rx="8" fill="url(#auth-page)" />
        <rect x="210" y="84" width="96" height="9" rx="4.5" fill="#0b2540" />
        <rect x="210" y="101" width="70" height="7" rx="3.5" fill="#8fa3b8" />
        {[126, 138, 150, 162, 184, 196].map((y, index) => (
          <rect key={y} x="210" y={y} width={[110, 104, 110, 80, 110, 96][index]} height="5" rx="2.5" fill="#c5d2df" />
        ))}
        <rect x="210" y="218" width="64" height="22" rx="11" fill="#d7f5f1" />
        <path d="M220 229l4 4 8-8" fill="none" stroke="#0e8f80" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="238" y="226" width="28" height="6" rx="3" fill="#0e8f80" />
      </g>

      {/* Graduation cap at the end of the path. */}
      <g transform="translate(330 46) rotate(10)">
        <path d="M0 26 56 0l56 26-56 26z" className="fill-brand-teal" />
        <path d="M24 37v20c0 8 14 13 32 13s32-5 32-13V37" fill="#0fa394" />
        <path d="M100 30v34" stroke="#f2c14e" strokeWidth="3" strokeLinecap="round" />
        <circle cx="100" cy="68" r="5" fill="#f2c14e" />
      </g>
    </svg>
  );
}
