import { Link } from 'react-router-dom';
import { GaleMark } from '@/shared/components/brand/GaleMark';
import { cn } from '@/shared/utils/cn';
import type { LogoContent } from '@/features/platform/website/types';

export interface LogoProps {
  logo: LogoContent;
  to: string;
  /** White version for dark backgrounds. */
  inverse?: boolean;
  className?: string;
}

/** Logo image, or Gale's cap mark until one is added, followed by the product name. */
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
        <GaleMark className="size-9 transition-transform duration-300 group-hover:rotate-[-6deg]" />
      )}
      <span className="type-section tracking-tight">{logo.name}</span>
    </Link>
  );
}
