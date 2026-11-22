import { cn } from '@/shared/utils/cn';

export interface SkeletonProps {
  className?: string;
}

/** Placeholder block shown while content loads. Set size with className. */
export function Skeleton({ className }: SkeletonProps) {
  return <span aria-hidden="true" className={cn('block h-3 animate-shimmer rounded-xs bg-surface-muted', className)} />;
}

export interface SkeletonListProps {
  /** Number of placeholder rows. */
  rows?: number;
  className?: string;
}

/** Stack of card-shaped placeholders matching list rows. */
export function SkeletonList({ rows = 4, className }: SkeletonListProps) {
  return (
    <div role="status" aria-busy="true" className={cn('flex flex-col gap-3', className)}>
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className="flex items-center gap-4 rounded-md border border-border bg-surface p-5 shadow-xs">
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-3.5 w-1/3" />
            <Skeleton className="w-1/5" />
          </div>
          <Skeleton className="hidden h-6 w-20 rounded-pill sm:block" />
          <Skeleton className="h-control-sm w-20 rounded-sm" />
        </div>
      ))}
    </div>
  );
}

/** Grid of placeholder cards matching metric tiles or panels. */
export function SkeletonCards({ count = 4, className }: { count?: number; className?: string }) {
  return (
    <div role="status" aria-busy="true" className={cn('grid gap-4 sm:grid-cols-2 xl:grid-cols-4', className)}>
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="flex flex-col gap-3 rounded-md border border-border bg-surface p-5 shadow-xs">
          <Skeleton className="w-1/2" />
          <Skeleton className="h-7 w-16" />
          <Skeleton className="w-2/3" />
        </div>
      ))}
    </div>
  );
}

/** Placeholder for detail pages: header, a wide panel and two cards. */
export function SkeletonDetail() {
  return (
    <div role="status" aria-busy="true" className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <Skeleton className="w-40" />
        <Skeleton className="h-8 w-80 max-w-full" />
        <Skeleton className="w-56" />
      </div>
      <Skeleton className="h-36 w-full rounded-md" />
      <div className="grid gap-4 md:grid-cols-2">
        <Skeleton className="h-48 rounded-md" />
        <Skeleton className="h-48 rounded-md" />
      </div>
    </div>
  );
}
