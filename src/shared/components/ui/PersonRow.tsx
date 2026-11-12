import type { ReactNode } from 'react';
import { cn } from '@/shared/utils/cn';
import { joinMeta } from '@/shared/utils/format';
import { Avatar } from './Avatar';
import { Card } from './Card';

export interface PersonRowProps {
  name: string;
  /** Meta parts joined with " · ", e.g. ["Computer Science", "Machine Learning"]. */
  meta?: string[];
  avatarUrl?: string | null;
  trailing?: ReactNode;
  onClick?: () => void;
  className?: string;
}

/** Figma "Person Row": avatar + name + department/specialism line. */
export function PersonRow({ name, meta = [], avatarUrl, trailing, onClick, className }: PersonRowProps) {
  return (
    <Card
      as={onClick ? 'button' : 'div'}
      padding="sm"
      onClick={onClick}
      interactive={Boolean(onClick)}
      className={cn('flex w-full items-center gap-3 text-left', className)}
    >
      <Avatar name={name} src={avatarUrl} size="md" />
      <div className="flex min-w-0 flex-1 flex-col">
        <p className="truncate text-body font-medium text-fg">{name}</p>
        {meta.length > 0 && <p className="truncate text-caption text-fg-muted">{joinMeta(...meta)}</p>}
      </div>
      {trailing && <div className="shrink-0">{trailing}</div>}
    </Card>
  );
}
