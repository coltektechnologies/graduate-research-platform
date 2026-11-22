import { Link } from 'react-router-dom';
import { buttonClasses, Card, PageHeader, StatusBadge } from '@/shared/components/ui';
import {
  GRADUATE_SCHOOL_DASHBOARD_TEXT as TEXT,
  GRADUATE_SCHOOL_METRICS,
  GRADUATE_SCHOOL_QUEUES,
} from '../content';

type QueueDestination = (typeof GRADUATE_SCHOOL_QUEUES)[number]['destination'];

interface GraduateSchoolDashboardProps {
  destinations: Record<QueueDestination, string>;
}

export function GraduateSchoolDashboard({ destinations }: GraduateSchoolDashboardProps) {
  return (
    <div className="flex animate-rise flex-col gap-6">
      <PageHeader title={TEXT.title} description={TEXT.description} />

      <Card
        padding="lg"
        className="flex flex-col items-start justify-between gap-5 border-warning/30 bg-warning-soft sm:flex-row sm:items-center"
      >
        <div className="flex max-w-3xl flex-col gap-2">
          <h2 className="text-body-lg font-semibold text-warning">{TEXT.attentionTitle}</h2>
          <p className="text-body text-fg">{TEXT.attentionDescription}</p>
        </div>
        <a
          href="#operational-queues-heading"
          className={buttonClasses({ variant: 'primary', size: 'sm', className: 'shrink-0' })}
        >
          {TEXT.viewAllQueues}
        </a>
      </Card>

      <section aria-label={TEXT.metricsLabel} className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {GRADUATE_SCHOOL_METRICS.map((metric) => (
          <Card key={metric.label} padding="md" className="flex min-w-0 flex-col gap-3">
            <p className="text-caption text-fg-muted">{metric.label}</p>
            <div className="flex items-center justify-between gap-3">
              <p className="text-page-title font-bold tabular-nums text-fg">{metric.value}</p>
              <StatusBadge tone={metric.tone}>{metric.status}</StatusBadge>
            </div>
          </Card>
        ))}
      </section>

      <section className="flex flex-col gap-3" aria-labelledby="operational-queues-heading">
        <h2 id="operational-queues-heading" className="text-section font-semibold text-fg">
          {TEXT.queuesTitle}
        </h2>
        <ul className="flex flex-col gap-3">
          {GRADUATE_SCHOOL_QUEUES.map((queue) => (
            <li key={queue.id}>
              <Card padding="md" className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 md:grid-cols-[minmax(10rem,1fr)_4rem_minmax(0,2fr)_auto]">
                <h3 className="min-w-0 text-body font-medium text-fg">{queue.label}</h3>
                <StatusBadge tone="neutral" className="w-full justify-start">
                  {queue.count}
                </StatusBadge>
                <p className="col-span-2 text-caption text-fg-muted md:col-span-1">{queue.description}</p>
                <Link
                  to={destinations[queue.destination]}
                  className="col-span-2 justify-self-end text-caption font-medium text-primary hover:text-primary-hover md:col-span-1 md:justify-self-start"
                >
                  {TEXT.openQueue}
                </Link>
              </Card>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
import { MetricCard, PageHeader } from '@/shared/components/ui';
import { staggerStyle } from '@/shared/utils/stagger';
import { GS_DASHBOARD_TEXT as TEXT } from '../content';

/** Home screen for the Graduate School Officer. */
export function GraduateSchoolDashboard() {
  return (
    <div className="flex animate-rise flex-col gap-6">
      <PageHeader eyebrow={TEXT.eyebrow} title={TEXT.title} description={TEXT.description} />
      <div className="stagger grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {TEXT.metrics.map((metric, index) => (
          <MetricCard key={metric.id} style={staggerStyle(index)} label={metric.label} value={metric.value} />
        ))}
      </div>
    </div>
  );
}
