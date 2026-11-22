import type { CSSProperties, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Icon, type IconName } from '@/shared/components/icons';
import { useCountUp } from '@/shared/hooks/useCountUp';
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
  /** Badge shown beside the value, e.g. "12 active". */
  badge?: ReactNode;
  loading?: boolean;
  onClick?: () => void;
  /** Makes the card a link. */
  href?: string;
  className?: string;
  style?: CSSProperties;
}

/** Counts up to a number when it first appears. */
function CountUp({ value }: { value: number }) {
  return <>{formatNumber(useCountUp(value))}</>;
}

const TREND_ICON: Record<TrendDirection, IconName> = { up: 'trendUp', down: 'trendDown', flat: 'minus' };

/** Label, large value and an optional supporting line. */
export function MetricCard({
  label,
  value,
  delta,
  trend,
  positiveDirection = 'up',
  icon,
  badge,
  loading = false,
  onClick,
  href,
  className,
  style,
}: MetricCardProps) {
  const trendTone =
    !trend || trend === 'flat' ? 'text-fg-muted' : trend === positiveDirection ? 'text-success' : 'text-danger';

  return (
    <Card
      as={href ? Link : onClick ? 'button' : 'div'}
      {...(href ? { to: href } : {})}
      onClick={onClick}
      interactive={Boolean(onClick ?? href)}
      style={style}
      className={cn('flex min-w-0 flex-col gap-1 text-left', (onClick ?? href) && 'hover:-translate-y-px', className)}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="type-label text-fg-muted">{label}</p>
        {icon && (
          <span className="-mt-1 inline-flex size-8 items-center justify-center rounded-sm bg-primary-soft text-primary">
            <Icon name={icon} size="sm" />
          </span>
        )}
      </div>
      {loading ? (
        <span className="my-1.5 h-7 w-20 animate-pulse rounded-xs bg-surface-muted" />
      ) : (
        <div className="flex flex-wrap items-center gap-3">
          <p className="type-page-title tabular-nums text-fg">
            {typeof value === 'number' ? <CountUp value={value} /> : value}
          </p>
          {badge}
        </div>
      )}
      {delta && (
        <p className={cn('inline-flex items-center gap-1 type-caption', trend ? trendTone : 'text-fg-muted')}>
          {trend && <Icon name={TREND_ICON[trend]} size="xs" />}
          {delta}
        </p>
      )}
    </Card>
  );
}
