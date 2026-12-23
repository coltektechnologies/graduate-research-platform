import type { HTMLAttributes } from 'react';
import { cn } from '@/shared/utils/cn';

/** Centres content and keeps the same side spacing on every page. */
export function Container({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('mx-auto w-full max-w-website px-4 sm:px-6 lg:px-10', className)} {...rest} />;
}
