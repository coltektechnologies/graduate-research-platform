import { useEffect, useRef, useState } from 'react';

export interface UseInViewOptions {
  /** Stop watching after the element has been seen once. */
  once?: boolean;
  /** How much of the element must be visible, from 0 to 1. */
  threshold?: number;
}

/** Tells you when an element scrolls into view. */
export function useInView<T extends Element>({ once = true, threshold = 0.15 }: UseInViewOptions = {}) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(() => typeof IntersectionObserver === 'undefined');

  useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setInView(true);
          if (once) observer.disconnect();
        } else if (!once) {
          setInView(false);
        }
      },
      { threshold },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [once, threshold]);

  return { ref, inView };
}
