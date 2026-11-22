import { useEffect, useState } from 'react';
import { useMediaQuery } from './useMediaQuery';

const DURATION_MS = 700;

/** Animates a number from zero to its value. Returns the value directly when motion is reduced. */
export function useCountUp(target: number): number {
  const reduceMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const [frame, setFrame] = useState<{ target: number; value: number }>({ target, value: 0 });

  useEffect(() => {
    if (reduceMotion) return;
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min((now - start) / DURATION_MS, 1);
      const eased = 1 - (1 - progress) ** 3;
      setFrame({ target, value: Math.round(target * eased) });
      if (progress < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, reduceMotion]);

  if (reduceMotion) return target;
  return frame.target === target ? frame.value : 0;
}
