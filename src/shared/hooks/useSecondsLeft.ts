import { useEffect, useEffectEvent, useState } from 'react';

const TICK_MS = 1000;

const secondsUntil = (expiresAt: string | null, now: Date) =>
  expiresAt ? Math.max(0, Math.floor((new Date(expiresAt).getTime() - now.getTime()) / TICK_MS)) : 0;

/** Seconds left until a time, refreshed every second. Calls onExpire once when it reaches zero. */
export function useSecondsLeft(expiresAt: string | null, clock: () => Date, onExpire?: () => void) {
  const [seconds, setSeconds] = useState(() => secondsUntil(expiresAt, clock()));
  const expire = useEffectEvent(() => onExpire?.());

  useEffect(() => {
    let done = secondsUntil(expiresAt, clock()) === 0;
    const timer = window.setInterval(() => {
      const next = secondsUntil(expiresAt, clock());
      setSeconds(next);
      if (next === 0 && !done) {
        done = true;
        expire();
      }
    }, TICK_MS);
    return () => window.clearInterval(timer);
  }, [expiresAt, clock]);

  return seconds;
}
