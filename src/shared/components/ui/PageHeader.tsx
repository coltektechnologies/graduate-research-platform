import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '@/shared/components/icons';
import { cn } from '@/shared/utils/cn';

export interface Breadcrumb {
  label: string;
  to?: string;
}

export interface PageHeaderProps {
  title: ReactNode;
  /** Secondary line, e.g. "2026/2027 academic year". */
  description?: ReactNode;
  eyebrow?: ReactNode;
  breadcrumbs?: Breadcrumb[];
  /** Primary page actions — stack below the title on mobile. */
  actions?: ReactNode;
  className?: string;
}

/** Figma "Page Header": 28px semibold title + caption subtitle. */
export function PageHeader({ title, description, eyebrow, breadcrumbs, actions, className }: PageHeaderProps) {
  return (
    <header className={cn('flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between', className)}>
      <div className="flex min-w-0 flex-col gap-1">
        {breadcrumbs && breadcrumbs.length > 0 && (
          <nav aria-label="Breadcrumb" className="mb-1">
            <ol className="flex flex-wrap items-center gap-1 text-caption text-fg-muted">
              {breadcrumbs.map((crumb, index) => (
                <li key={`${crumb.label}-${index}`} className="inline-flex items-center gap-1">
                  {index > 0 && <Icon name="chevronRight" size="xs" className="text-fg-subtle" />}
                  {crumb.to ? (
                    <Link to={crumb.to} className="hover:text-primary">
                      {crumb.label}
                    </Link>
                  ) : (
                    <span aria-current="page" className="text-fg">
                      {crumb.label}
                    </span>
                  )}
                </li>
              ))}
            </ol>
          </nav>
        )}
        {eyebrow && <p className="text-caption font-medium text-primary">{eyebrow}</p>}
        <h1 className="text-page-title-sm font-semibold text-fg sm:text-page-title">{title}</h1>
        {description && <p className="text-caption text-fg-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2 sm:shrink-0">{actions}</div>}
    </header>
  );
}
