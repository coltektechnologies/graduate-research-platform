import type { CSSProperties, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { cn } from '@/shared/utils/cn';

export interface ListRowProps {
  title: ReactNode;
  subtitle?: ReactNode;
  /** Small text above the title, such as an id or time. */
  overline?: ReactNode;
  /** Middle columns, e.g. scope, dates or notes. */
  meta?: ReactNode[];
  /** Status badges shown before the action. */
  badges?: ReactNode;
  /** Button or link on the right. */
  action?: ReactNode;
  /** Makes the whole row a link. Keep `action` free of other links when set. */
  to?: string;
  /** CSS grid template for md screens and up. Defaults to title, meta, badges and action columns. */
  columns?: string;
  className?: string;
  style?: CSSProperties;
}

/** Card row used by list screens. Columns line up on wide screens and stack on mobile. */
export function ListRow({ title, subtitle, overline, meta = [], badges, action, to, columns, className, style }: ListRowProps) {
  const content = (
    <>
      <div className="flex min-w-0 flex-col gap-0.5">
        {overline && <p className="type-caption text-fg-subtle uppercase">{overline}</p>}
        <p className="truncate type-card-heading text-fg">{title}</p>
        {subtitle && <p className="truncate text-caption text-fg-muted">{subtitle}</p>}
      </div>
      {meta.map((item, index) => (
        <div key={index} className="min-w-0 text-caption text-fg-muted">
          {item}
        </div>
      ))}
      {badges && <div className="flex flex-wrap items-center gap-2">{badges}</div>}
      {action && <div className="flex md:justify-end">{action}</div>}
    </>
  );

  const template =
    columns ??
    [
      'minmax(0,2fr)',
      meta.length > 0 ? `repeat(${meta.length},minmax(0,1.4fr))` : '',
      badges ? 'minmax(0,1fr)' : '',
      action ? 'auto' : '',
    ]
      .filter(Boolean)
      .join(' ');

  const classes = cn(
    'grid grid-cols-1 items-center gap-3 rounded-md border border-border bg-surface p-4 shadow-xs md:grid-cols-(--row-columns) md:gap-4 md:px-5',
    'transition-[border-color,box-shadow,transform] duration-200 ease-standard',
    to && 'hover:-translate-y-px hover:border-border-strong hover:shadow-md',
    className,
  );
  const rowStyle = { ...style, '--row-columns': template } as CSSProperties;

  if (to) {
    return (
      <Link to={to} className={classes} style={rowStyle}>
        {content}
      </Link>
    );
  }

  return (
    <div className={classes} style={rowStyle}>
      {content}
    </div>
  );
}
