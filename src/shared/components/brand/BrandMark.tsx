import { APP_CONFIG } from '@/shared/config/app';
import { cn } from '@/shared/utils/cn';
import { BRAND_MARK_SIZES } from './config';

export interface BrandMarkProps {
  size?: keyof typeof BRAND_MARK_SIZES;
  /** Show the product name beside the mark. */
  withName?: boolean;
  className?: string;
}

/** Product mark: mortarboard on a navy tile, drawn with brand tokens only. */
export function BrandMark({ size = 'md', withName = false, className }: BrandMarkProps) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <svg viewBox="0 0 32 32" className={cn('shrink-0', BRAND_MARK_SIZES[size])} aria-hidden="true">
        <rect width="32" height="32" rx="8" fill="var(--color-brand-navy)" />
        <path d="M8 12.5 16 8.5l8 4-8 4-8-4Z" fill="var(--color-brand-blue)" />
        <path d="M11 15v4.2c0 1.5 2.2 2.8 5 2.8s5-1.3 5-2.8V15l-5 2.5-5-2.5Z" fill="var(--color-brand-teal)" />
        <path d="M24 12.5v5" stroke="var(--color-brand-teal)" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
      {withName && (
        <span className="flex flex-col leading-tight">
          <span className="text-body font-semibold text-fg">{APP_CONFIG.organisation}</span>
          <span className="text-micro font-medium tracking-wide text-fg-muted uppercase">Research &amp; Thesis Tracker</span>
        </span>
      )}
    </span>
  );
}
