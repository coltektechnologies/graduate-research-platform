import { useCallback, useEffect, useEffectEvent, useState } from 'react';

export type QueryStatus = 'loading' | 'error' | 'success';

/** Subscribe to change notifications; returns an unsubscribe function. */
export type ChangeSubscription = (onChange: () => void) => () => void;

export interface QueryResult<T> {
  status: QueryStatus;
  data: T | undefined;
  error: Error | null;
  /** True while newer data loads behind data already on screen. */
  refreshing: boolean;
  refetch: () => void;
}

interface Settled<T> {
  key: string;
  version: number;
  data?: T;
  error?: Error;
}

const toError = (value: unknown): Error => (value instanceof Error ? value : new Error(String(value)));

/**
 * Loads data for a screen and tracks loading, error and success states.
 * Change `key` to load something else. Pass `subscribe` to refetch when data changes elsewhere.
 */
export function useQuery<T>(key: string, fetcher: () => Promise<T>, subscribe?: ChangeSubscription): QueryResult<T> {
  const [version, setVersion] = useState(0);
  const [settled, setSettled] = useState<Settled<T> | null>(null);
  const runFetch = useEffectEvent(fetcher);

  useEffect(() => {
    let active = true;
    runFetch().then(
      (data) => {
        if (active) setSettled({ key, version, data });
      },
      (error: unknown) => {
        if (active) setSettled((previous) => ({ key, version, data: previous?.key === key ? previous.data : undefined, error: toError(error) }));
      },
    );
    return () => {
      active = false;
    };
  }, [key, version]);

  useEffect(() => {
    if (!subscribe) return;
    return subscribe(() => setVersion((value) => value + 1));
  }, [subscribe]);

  const refetch = useCallback(() => setVersion((value) => value + 1), []);

  const sameKey = settled?.key === key;
  const current = sameKey && settled.version === version;
  const data = sameKey ? settled.data : undefined;
  const error = current ? (settled.error ?? null) : null;

  let status: QueryStatus = 'loading';
  if (error && data === undefined) status = 'error';
  else if (data !== undefined) status = 'success';

  return { status, data, error, refreshing: status === 'success' && !current, refetch };
}
