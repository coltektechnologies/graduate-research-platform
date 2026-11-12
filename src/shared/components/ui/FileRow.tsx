import type { ReactNode } from 'react';
import { Icon } from '@/shared/components/icons';
import { cn } from '@/shared/utils/cn';
import { formatDate, formatFileSize, joinMeta } from '@/shared/utils/format';
import { Card } from './Card';

export interface FileRowProps {
  name: string;
  /** File type label, e.g. "PDF". */
  type?: string;
  sizeBytes?: number;
  updatedAt?: Date | string;
  trailing?: ReactNode;
  onClick?: () => void;
  className?: string;
}

/** Figma "File Row": file tile + name + "PDF · 5.8 MB · 10 Oct 2026". */
export function FileRow({ name, type, sizeBytes, updatedAt, trailing, onClick, className }: FileRowProps) {
  const meta = joinMeta(
    type,
    sizeBytes !== undefined && formatFileSize(sizeBytes),
    updatedAt !== undefined && formatDate(updatedAt),
  );

  return (
    <Card
      as={onClick ? 'button' : 'div'}
      padding="sm"
      onClick={onClick}
      interactive={Boolean(onClick)}
      className={cn('flex w-full items-center gap-3 text-left', className)}
    >
      <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-sm bg-surface-muted text-fg-subtle">
        <Icon name="file" size="md" />
      </span>
      <div className="flex min-w-0 flex-1 flex-col">
        <p className="truncate text-body font-medium text-fg">{name}</p>
        {meta && <p className="truncate text-caption text-fg-muted">{meta}</p>}
      </div>
      {trailing && <div className="shrink-0">{trailing}</div>}
    </Card>
  );
}
