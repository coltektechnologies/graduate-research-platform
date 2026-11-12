import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { PATHS } from '@/app/router/paths';
import { buttonClasses } from '@/shared/components/ui';

export interface StatusScreenProps {
  code: string;
  title: string;
  description: ReactNode;
  action?: ReactNode;
}

/** Full-page status layout shared by 404 and error pages. */
export function StatusScreen({ code, title, description, action }: StatusScreenProps) {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-app px-4">
      <div className="flex max-w-md flex-col items-center gap-4 text-center">
        <p className="text-caption font-semibold tracking-widest text-primary uppercase">{code}</p>
        <h1 className="text-page-title font-semibold text-fg">{title}</h1>
        <p className="text-body text-fg-muted">{description}</p>
        {action ?? (
          <Link to={PATHS.platform.home} className={buttonClasses({ variant: 'primary', className: 'mt-2' })}>
            Return home
          </Link>
        )}
      </div>
    </main>
  );
}
