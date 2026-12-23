import { Link } from 'react-router-dom';
import { cn } from '@/shared/utils/cn';
import type { LogoContent } from '@/features/platform/website/types';

export interface LogoProps {
  logo: LogoContent;
  to: string;
  /** White version for dark backgrounds. */
  inverse?: boolean;
  className?: string;
}

/** First letter of up to two words, e.g. "Gale" → "G". */
const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join('');

/** Logo image, or a monogram until one is added, followed by the product name. */
export function Logo({ logo, to, inverse = false, className }: LogoProps) {
  return (
    <Link
      to={to}
      aria-label={`${logo.name} home`}
      className={cn(
        'group inline-flex items-center gap-2.5 rounded-xs transition-opacity hover:opacity-90',
        inverse ? 'text-on-dark' : 'text-fg',
        className,
      )}
    >
      {logo.src ? (
        <img src={logo.src} alt="" className="h-8 w-auto" />
      ) : (
        <span
          aria-hidden="true"
          className={cn(
            'inline-flex size-8 items-center justify-center rounded-sm type-label transition-transform duration-300 group-hover:rotate-[-6deg]',
            inverse ? 'bg-on-dark text-brand-navy' : 'bg-brand-navy text-on-dark dark:bg-primary',
          )}
        >
          {initials(logo.name)}
        </span>
      )}
      <span className="type-section tracking-tight">{logo.name}</span>
    </Link>
  );
}
