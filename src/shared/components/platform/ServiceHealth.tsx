import { Link } from 'react-router-dom';
import { Button, Card, StatusBadge } from '@/shared/components/ui';
import type { PlatformService, ServiceState } from '@/shared/types/platform';
import { cn } from '@/shared/utils/cn';
import { formatTime } from '@/shared/utils/format';
import { staggerStyle } from '@/shared/utils/stagger';
import { PLATFORM_VIEW_TEXT, SERVICE_STATE_LABELS, SERVICE_TONES } from './content';

const TEXT = PLATFORM_VIEW_TEXT.health;

export function ServiceStateBadge({ state }: { state: ServiceState }) {
  return (
    <StatusBadge tone={SERVICE_TONES[state]} dot pulse={state !== 'operational'}>
      {SERVICE_STATE_LABELS[state]}
    </StatusBadge>
  );
}

export interface PlatformStatusBannerProps {
  services: PlatformService[];
  refreshedAt: string;
  onRefresh?: () => void;
  refreshing?: boolean;
}

/** Overall platform status with the time it was last checked. */
export function PlatformStatusBanner({ services, refreshedAt, onRefresh, refreshing = false }: PlatformStatusBannerProps) {
  const outage = services.filter((service) => service.state === 'outage').length;
  const degraded = services.filter((service) => service.state === 'degraded').length;
  const tone = outage > 0 ? 'danger' : degraded > 0 ? 'warning' : 'success';
  const summary = outage > 0 ? TEXT.outage(outage) : degraded > 0 ? TEXT.degraded(degraded) : TEXT.allOperational;
  const tones = { success: 'border-success/20 bg-success-soft', warning: 'border-warning/25 bg-warning-soft', danger: 'border-danger/25 bg-danger-soft' };
  const text = { success: 'text-success', warning: 'text-warning', danger: 'text-danger' };

  return (
    <div className={cn('flex animate-rise flex-col gap-3 rounded-md border p-5 sm:flex-row sm:items-center sm:justify-between', tones[tone])}>
      <div className="flex flex-col gap-1">
        <p className={cn('type-label', text[tone])}>{TEXT.statusLabel}</p>
        <p className="type-section text-fg">{summary}</p>
      </div>
      <div className="flex items-center gap-3">
        <p className="type-caption text-fg-muted">{TEXT.refreshed(formatTime(refreshedAt))}</p>
        {onRefresh && (
          <Button variant="ghost" size="sm" leftIcon="refresh" loading={refreshing} onClick={onRefresh}>
            {TEXT.refresh}
          </Button>
        )}
      </div>
    </div>
  );
}

export interface ServiceGridProps {
  services: PlatformService[];
  /** Where "Open details" goes for a service. Leave undefined to hide the link. */
  linkFor?: (service: PlatformService) => string | undefined;
  columns?: 2 | 3;
}

/** Card per service with its state and availability. */
export function ServiceGrid({ services, linkFor, columns = 2 }: ServiceGridProps) {
  return (
    <div className={cn('stagger grid grid-cols-1 gap-4 sm:grid-cols-2', columns === 3 && 'xl:grid-cols-3')}>
      {services.map((service, index) => {
        const href = linkFor?.(service);
        return (
          <Card key={service.id} style={staggerStyle(index)} className={cn('flex flex-col gap-3', service.state !== 'operational' && 'border-warning/40')}>
            <div className="flex items-start justify-between gap-3">
              <p className="type-card-heading text-fg">{service.name}</p>
              <ServiceStateBadge state={service.state} />
            </div>
            {service.availability && <p className="type-caption text-fg-muted">{TEXT.availability(service.availability)}</p>}
            {href && (
              <Link to={href} className="mt-auto inline-flex w-fit items-center gap-1 self-end type-label text-primary hover:underline">
                {TEXT.details}
              </Link>
            )}
          </Card>
        );
      })}
    </div>
  );
}
