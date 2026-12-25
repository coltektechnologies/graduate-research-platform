import { cn } from '@/shared/utils/cn';

/** Gale's mark: a graduation cap on a teal tile. Decorative; put the product name beside it. */
export function GaleMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" className={cn('size-10 shrink-0', className)}>
      <rect width="40" height="40" rx="10" className="fill-brand-teal" />
      <path d="M8 17 20 11l12 6-12 6z" className="fill-auth-panel" />
      <path d="M13 20v6c0 2 3.5 3.5 7 3.5s7-1.5 7-3.5v-6" fill="none" strokeWidth="2.2" strokeLinecap="round" className="stroke-auth-panel" />
    </svg>
  );
}
