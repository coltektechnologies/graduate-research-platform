import type { ReactNode } from 'react';
import type { QueryResult } from '@/shared/hooks/useQuery';
import { SkeletonList } from './Skeleton';
import { ErrorState, type ErrorStateProps } from './StateMessage';

export interface QueryViewProps<T> {
  query: QueryResult<T>;
  /** Shown while the first load is in progress. Defaults to skeleton rows. */
  loading?: ReactNode;
  /** Return true when the data counts as empty. */
  isEmpty?: (data: T) => boolean;
  /** Shown when `isEmpty` returns true. */
  empty?: ReactNode;
  error?: Omit<ErrorStateProps, 'onRetry'>;
  children: (data: T) => ReactNode;
}

/** Renders the loading, error, empty or populated view for a query. */
export function QueryView<T>({ query, loading, isEmpty, empty, error, children }: QueryViewProps<T>) {
  if (query.status === 'loading') return <>{loading ?? <SkeletonList />}</>;
  if (query.status === 'error' || query.data === undefined) {
    return <ErrorState {...error} description={error?.description ?? query.error?.message} onRetry={query.refetch} />;
  }
  if (isEmpty?.(query.data) && empty) return <>{empty}</>;
  return <>{children(query.data)}</>;
}
