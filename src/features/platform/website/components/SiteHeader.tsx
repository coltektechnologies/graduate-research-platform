import type { ReactNode } from 'react';
import { BrandMark } from '@/shared/components/brand';

/** Public website header — brand on the left, caller-supplied actions on the right. */
export function SiteHeader({ actions }: { actions?: ReactNode }) {
  return (
    <header className="relative z-10 mx-auto flex h-20 w-full max-w-main items-center justify-between px-4 md:px-6 lg:px-content-inset">
      <BrandMark withName />
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </header>
  );
}
