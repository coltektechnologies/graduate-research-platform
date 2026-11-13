import type { ElementType, ReactNode } from 'react';
import { useInView } from '@/shared/hooks/useInView';
import { cn } from '@/shared/utils/cn';

export interface RevealProps {
  as?: ElementType;
  /** Delay in milliseconds, used to stagger items in a list. */
  delay?: number;
  className?: string;
  children: ReactNode;
}

/** Fades its content in when it scrolls into view. */
export function Reveal({ as: Component = 'div', delay = 0, className, children }: RevealProps) {
  const { ref, inView } = useInView<HTMLElement>();

  return (
    <Component
      ref={ref}
      data-visible={inView}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
      className={cn('reveal', className)}
    >
      {children}
    </Component>
  );
}
