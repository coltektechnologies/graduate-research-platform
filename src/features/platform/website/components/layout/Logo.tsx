import { Link } from 'react-router-dom';
import { Icon } from '@/shared/components/icons';
import { cn } from '@/shared/utils/cn';
import type { LogoContent } from '@/features/platform/website/types';

export interface LogoProps {
  logo: LogoContent;
  to: string;
  /** White version for dark backgrounds. */
  inverse?: boolean;
  className?: string;
}

/** Logo image (or a placeholder until one is added) with the product name. */
export function Logo({ logo, to, inverse = false, className }: LogoProps) {
  return (
    <Link
      to={to}
      aria-label={`${logo.name} home`}
      className={cn(
        'inline-flex items-center gap-2.5 rounded-xs transition-opacity hover:opacity-80',
        inverse ? 'text-on-dark' : 'text-fg',
        className,
      )}
    >
      {logo.src ? (
        <img src={logo.src} alt="" className="h-8 w-auto" />
      ) : (
        <span
          aria-hidden="true"
          title="Logo placeholder"
          className="inline-flex size-8 items-center justify-center rounded-sm border border-dashed border-current/40 opacity-70"
        >
          <Icon name="image" size="sm" />
        </span>
      )}
      <span className="text-section font-bold tracking-tight">{logo.name}</span>
    </Link>
  );
}
