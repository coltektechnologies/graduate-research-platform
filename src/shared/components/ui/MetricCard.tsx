import type { ReactNode } from 'react';
import { Icon, type IconName } from '@/shared/components/icons';
import { cn } from '@/shared/utils/cn';
import { formatNumber } from '@/shared/utils/format';
import { Card } from './Card';

export type TrendDirection = 'up' | 'down' | 'flat';

export interface MetricCardProps {
  label: ReactNode;
  value: number | string;
  /** Supporting line, e.g. "+18 this month". */
  delta?: ReactNode;
  trend?: TrendDirection;
  /** Whether "up" is good (default) or bad, e.g. overdue cases. */
  positiveDirection?: Exclude<TrendDirection, 'flat'>;
  icon?: IconName;
  loading?: boolean;
  onClick?: () => void;
  className?: string;
}

const TREND_ICON: Record<TrendDirection, IconName> = { up: 'trendUp', down: 'trendDown', flat: 'minus' };

/** Figma "Metric Card": caption label, 28px value, delta line. */
export function MetricCard({
  label,
  value,
  delta,
  trend,
  positiveDirection = 'up',
  icon,
  loading = false,
  onClick,
  className,
}: MetricCardProps) {
  const trendTone =
    !trend || trend === 'flat' ? 'text-fg-muted' : trend === positiveDirection ? 'text-success' : 'text-danger';

  return (
    <Card
      as={onClick ? 'button' : 'div'}
      onClick={onClick}
      interactive={Boolean(onClick)}
      className={cn('flex min-w-0 flex-col gap-1 text-left', className)}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-caption text-fg-muted">{label}</p>
        {icon && (
          <span className="-mt-1 inline-flex size-8 items-center justify-center rounded-sm bg-primary-soft text-primary">
            <Icon name={icon} size="sm" />
          </span>
        )}
      </div>
      {loading ? (
        <span className="my-1.5 h-7 w-20 animate-pulse rounded-xs bg-surface-muted" />
      ) : (
        <p className="text-page-title font-bold tabular-nums text-fg">
          {typeof value === 'number' ? formatNumber(value) : value}
        </p>
      )}
      {delta && (
        <p className={cn('inline-flex items-center gap-1 text-caption', trend ? trendTone : 'text-fg-muted')}>
          {trend && <Icon name={TREND_ICON[trend]} size="xs" />}
          {delta}
        </p>
      )}
    </Card>
  );
}
