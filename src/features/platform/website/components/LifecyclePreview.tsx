import { Icon } from '@/shared/components/icons';
import { Card, FileRow, MetricCard, PersonRow, StatusBadge } from '@/shared/components/ui';
import { cn } from '@/shared/utils/cn';
import { PREVIEW_CASE } from '../content';
import { StageTracker } from './StageTracker';

/**
 * Decorative product preview composed from real shared components.
 * Hidden from assistive tech — the sample data is illustrative only.
 */
export function LifecyclePreview({ className }: { className?: string }) {
  const { reference, programme, title, stages, nextAction, metric, supervisor, file } = PREVIEW_CASE;

  return (
    <div aria-hidden="true" className={cn('relative mx-auto w-full max-w-[520px] select-none', className)}>
      {/* Back plate for depth */}
      <div className="absolute inset-x-6 -top-3 bottom-6 rounded-lg border border-border bg-surface/60 shadow-sm" />

      <Card padding="lg" className="relative flex flex-col gap-5 shadow-lg">
        <div className="flex flex-col gap-1.5 sm:pr-40">
          <div className="flex items-center gap-2">
            <p className="text-micro font-medium tracking-wide text-fg-subtle uppercase">
              {programme} · {reference}
            </p>
            <StatusBadge tone="info" size="sm">
              In progress
            </StatusBadge>
          </div>
          <p className="text-body-lg leading-snug font-semibold text-fg">{title}</p>
        </div>

        <StageTracker stages={stages} />

        <div className="flex items-center gap-3 rounded-sm border border-border bg-surface-muted px-3.5 py-3">
          <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-xs bg-surface text-primary shadow-xs">
            <Icon name="reviews" size="sm" />
          </span>
          <div className="flex min-w-0 flex-1 flex-col">
            <p className="text-micro text-fg-muted">Next action</p>
            <p className="truncate text-caption font-medium text-fg">
              {nextAction.label} · {nextAction.owner}
            </p>
          </div>
          <StatusBadge tone="warning" size="sm">
            {nextAction.due}
          </StatusBadge>
        </div>

        <FileRow name={file.name} type={file.type} sizeBytes={file.sizeBytes} updatedAt={file.updatedAt} className="shadow-none" />
      </Card>

      <MetricCard
        label={metric.label}
        value={metric.value}
        delta={metric.delta}
        trend="up"
        className="absolute -top-10 -right-4 hidden w-48 shadow-md sm:flex xl:-right-10"
      />

      <PersonRow
        name={supervisor.name}
        meta={[...supervisor.meta]}
        className="absolute -bottom-8 -left-4 hidden w-72 shadow-md sm:flex xl:-left-10"
      />
    </div>
  );
}
