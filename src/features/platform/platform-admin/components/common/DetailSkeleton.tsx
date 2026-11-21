import { Skeleton } from '@/shared/components/ui';

/** Placeholder for detail pages: header, a wide panel and two cards. */
export function DetailSkeleton() {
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
