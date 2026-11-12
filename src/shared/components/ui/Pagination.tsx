import { cn } from '@/shared/utils/cn';
import { ELLIPSIS, getPageItems } from '@/shared/utils/pagination';
import { Button } from './Button';

export interface PaginationProps {
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
  /** Pages shown either side of the current page on desktop. */
  siblings?: number;
  /** Optional "Showing 1–10 of 87" summary. */
  summary?: { pageSize: number; total: number };
  className?: string;
}

const pageButton =
  'inline-flex size-control-sm items-center justify-center rounded-sm text-caption font-medium transition-colors duration-150';

/** Page navigation. Desktop: numbered pages. Mobile: compact "Page x of y". */
export function Pagination({ page, pageCount, onPageChange, siblings = 1, summary, className }: PaginationProps) {
  if (pageCount <= 1 && !summary) return null;

  const go = (next: number) => onPageChange(Math.min(Math.max(next, 1), pageCount));
  const items = getPageItems(page, pageCount, siblings);
  const from = summary ? (page - 1) * summary.pageSize + 1 : 0;
  const to = summary ? Math.min(page * summary.pageSize, summary.total) : 0;

  return (
    <nav
      aria-label="Pagination"
      className={cn('flex flex-wrap items-center justify-between gap-3 text-caption text-fg-muted', className)}
    >
      {summary && (
        <p>
          Showing <span className="font-medium text-fg">{from}</span>–<span className="font-medium text-fg">{to}</span>{' '}
          of <span className="font-medium text-fg">{summary.total}</span>
        </p>
      )}

      <div className="ml-auto flex items-center gap-1">
        <Button
          variant="secondary"
          size="sm"
          leftIcon="chevronLeft"
          onClick={() => go(page - 1)}
          disabled={page <= 1}
          aria-label="Previous page"
        >
          <span className="hidden sm:inline">Previous</span>
        </Button>

        <span className="px-3 sm:hidden">
          Page <span className="font-medium text-fg">{page}</span> of {pageCount}
        </span>

        <ul className="hidden items-center gap-1 sm:flex">
          {items.map((item, index) =>
            item === ELLIPSIS ? (
              <li key={`ellipsis-${index}`} aria-hidden="true" className={cn(pageButton, 'text-fg-subtle')}>
                …
              </li>
            ) : (
              <li key={item}>
                <button
                  type="button"
                  onClick={() => go(item)}
                  aria-current={item === page ? 'page' : undefined}
                  className={cn(
                    pageButton,
                    item === page ? 'bg-primary text-primary-fg' : 'text-fg hover:bg-surface-muted',
                  )}
                >
                  {item}
                </button>
              </li>
            ),
          )}
        </ul>

        <Button
          variant="secondary"
          size="sm"
          rightIcon="chevronRight"
          onClick={() => go(page + 1)}
          disabled={page >= pageCount}
          aria-label="Next page"
        >
          <span className="hidden sm:inline">Next</span>
        </Button>
      </div>
    </nav>
  );
}
