import type { Key, ReactNode } from 'react';
import { cn } from '@/shared/utils/cn';

export interface TableColumn<T> {
  key: string;
  header: ReactNode;
  /** Cell renderer. Defaults to `row[key]`. */
  cell?: (row: T, index: number) => ReactNode;
  align?: 'left' | 'center' | 'right';
  width?: string;
  /**
   * Mobile card behaviour (Figma: "Tables collapse to cards / fewer columns").
   * `title` = card heading, `meta` = shown as label/value, `hidden` = desktop only.
   */
  mobile?: 'title' | 'meta' | 'hidden';
  className?: string;
}

export interface TableProps<T> {
  columns: readonly TableColumn<T>[];
  data: readonly T[];
  rowKey: (row: T, index: number) => Key;
  onRowClick?: (row: T) => void;
  loading?: boolean;
  /** Number of skeleton rows while loading. */
  skeletonRows?: number;
  empty?: ReactNode;
  caption?: string;
  className?: string;
}

const ALIGN = { left: 'text-left', center: 'text-center', right: 'text-right' } as const;

const renderCell = <T,>(column: TableColumn<T>, row: T, index: number): ReactNode =>
  column.cell ? column.cell(row, index) : ((row as Record<string, unknown>)[column.key] as ReactNode);

/** Responsive data table: full table from `md`, stacked cards on mobile. */
export function Table<T>({
  columns,
  data,
  rowKey,
  onRowClick,
  loading = false,
  skeletonRows = 5,
  empty = 'No records to show.',
  caption,
  className,
}: TableProps<T>) {
  const isEmpty = !loading && data.length === 0;
  const titleColumn = columns.find((column) => column.mobile === 'title') ?? columns[0];
  const metaColumns = columns.filter((column) => column !== titleColumn && column.mobile !== 'hidden');

  return (
    <div className={cn('overflow-hidden rounded-md border border-border bg-surface shadow-sm', className)}>
      {/* Desktop / tablet */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full border-collapse text-body">
          {caption && <caption className="sr-only">{caption}</caption>}
          <thead className="bg-surface-muted">
            <tr>
              {columns.map((column) => (
                <th
                  key={column.key}
                  scope="col"
                  style={column.width ? { width: column.width } : undefined}
                  className={cn(
                    'h-11 px-4 text-caption font-semibold whitespace-nowrap text-fg-muted',
                    ALIGN[column.align ?? 'left'],
                  )}
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading
              ? Array.from({ length: skeletonRows }, (_, index) => (
                  <tr key={`skeleton-${index}`} className="border-t border-border">
                    {columns.map((column) => (
                      <td key={column.key} className="h-14 px-4">
                        <span className="block h-3 w-3/4 animate-pulse rounded-xs bg-surface-muted" />
                      </td>
                    ))}
                  </tr>
                ))
              : data.map((row, index) => (
                  <tr
                    key={rowKey(row, index)}
                    onClick={onRowClick ? () => onRowClick(row) : undefined}
                    className={cn(
                      'border-t border-border transition-colors duration-100',
                      onRowClick && 'cursor-pointer hover:bg-surface-muted/60',
                    )}
                  >
                    {columns.map((column) => (
                      <td
                        key={column.key}
                        className={cn('h-14 px-4 text-fg', ALIGN[column.align ?? 'left'], column.className)}
                      >
                        {renderCell(column, row, index)}
                      </td>
                    ))}
                  </tr>
                ))}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <ul className="divide-y divide-border md:hidden">
        {!loading &&
          data.map((row, index) => (
            <li key={rowKey(row, index)}>
              <div
                role={onRowClick ? 'button' : undefined}
                tabIndex={onRowClick ? 0 : undefined}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                onKeyDown={
                  onRowClick
                    ? (event) => {
                        if (event.key === 'Enter' || event.key === ' ') onRowClick(row);
                      }
                    : undefined
                }
                className={cn('flex flex-col gap-2 p-4', onRowClick && 'active:bg-surface-muted')}
              >
                {titleColumn && (
                  <div className="text-body font-medium text-fg">{renderCell(titleColumn, row, index)}</div>
                )}
                {metaColumns.length > 0 && (
                  <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-caption">
                    {metaColumns.map((column) => (
                      <div key={column.key} className="contents">
                        <dt className="text-fg-muted">{column.header}</dt>
                        <dd className="text-right text-fg">{renderCell(column, row, index)}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </div>
            </li>
          ))}
        {loading &&
          Array.from({ length: Math.min(skeletonRows, 3) }, (_, index) => (
            <li key={`m-skeleton-${index}`} className="flex flex-col gap-2 p-4">
              <span className="h-3.5 w-1/2 animate-pulse rounded-xs bg-surface-muted" />
              <span className="h-3 w-3/4 animate-pulse rounded-xs bg-surface-muted" />
            </li>
          ))}
      </ul>

      {isEmpty && <div className="px-4 py-12 text-center text-body text-fg-muted">{empty}</div>}
    </div>
  );
}
