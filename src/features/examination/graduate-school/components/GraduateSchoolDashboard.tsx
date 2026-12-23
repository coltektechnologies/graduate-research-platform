import { Link } from 'react-router-dom';
import { PATHS } from '@/app/router/paths';
import { ApiError } from '@/shared/api';
import { buttonClasses, Card, PageHeader, Panel, QueryView, StatusBadge } from '@/shared/components/ui';
import { GRADUATE_SCHOOL_DASHBOARD_TEXT as TEXT, GRADUATE_SCHOOL_METRICS, GRADUATE_SCHOOL_QUEUES } from '../content';
import { useDashboardCounts } from '../hooks/useCases';

type QueueDestination = (typeof GRADUATE_SCHOOL_QUEUES)[number]['destination'];

interface GraduateSchoolDashboardProps {
  /** Where each queue opens; null hides the link for people who cannot open that page. */
  destinations: Record<QueueDestination, string | null>;
}

const ATTENTION_STATES = ['needs_attention', 'due_soon', 'overdue', 'blocked', 'manual_attention_required'];

const sum = (counts: Record<string, number>, keys: readonly string[]) => keys.reduce((total, key) => total + (counts[key] ?? 0), 0);

export function GraduateSchoolDashboard({ destinations }: GraduateSchoolDashboardProps) {
  const counts = useDashboardCounts();
  const restricted = counts.error instanceof ApiError && counts.error.status === 403;

  return (
    <div className="flex animate-rise flex-col gap-6">
      <PageHeader title={TEXT.title} description={TEXT.description} />

      {restricted ? (
        <Panel tone="info" size="sm">
          {TEXT.restricted}
        </Panel>
      ) : (
        <QueryView query={counts} error={{ title: TEXT.error }}>
          {({ stages, attention }) => {
            const flagged = sum(attention, ATTENTION_STATES);
            return (
              <>
                <Card
                  padding="lg"
                  className={
                    flagged > 0
                      ? 'flex flex-col items-start justify-between gap-5 border-warning/30 bg-warning-soft sm:flex-row sm:items-center'
                      : 'flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center'
                  }
                >
                  <div className="flex max-w-3xl flex-col gap-2">
                    <h2 className={flagged > 0 ? 'text-body-lg font-semibold text-warning' : 'text-body-lg font-semibold text-fg'}>
                      {flagged > 0 ? TEXT.attentionTitle(flagged) : TEXT.attentionClear}
                    </h2>
                    <p className="text-body text-fg">{TEXT.attentionDescription}</p>
                  </div>
                  {flagged > 0 && (
                    <Link
                      to={PATHS.graduateSchool.researchCases}
                      className={buttonClasses({ variant: 'primary', size: 'sm', className: 'shrink-0' })}
                    >
                      {TEXT.viewAttention}
                    </Link>
                  )}
                </Card>

                <section aria-label={TEXT.metricsLabel} className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  {GRADUATE_SCHOOL_METRICS.map((metric) => (
                    <Card key={metric.label} padding="md" className="flex min-w-0 flex-col gap-3">
                      <p className="text-caption text-fg-muted">{metric.label}</p>
                      <p className="text-page-title font-bold tabular-nums text-fg">{sum(stages, metric.stages)}</p>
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
                        <Card
                          padding="md"
                          className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 md:grid-cols-[minmax(10rem,1fr)_4rem_minmax(0,2fr)_auto]"
                        >
                          <h3 className="min-w-0 text-body font-medium text-fg">{queue.label}</h3>
                          <StatusBadge tone="neutral" className="w-full justify-start">
                            {sum(stages, queue.stages)}
                          </StatusBadge>
                          <p className="col-span-2 text-caption text-fg-muted md:col-span-1">{queue.description}</p>
                          {destinations[queue.destination] ? (
                            <Link
                              to={destinations[queue.destination] ?? ''}
                              className="col-span-2 justify-self-end text-caption font-medium text-primary hover:text-primary-hover md:col-span-1 md:justify-self-start"
                            >
                              {TEXT.openQueue}
                            </Link>
                          ) : (
                            <span aria-hidden="true" />
                          )}
                        </Card>
                      </li>
                    ))}
                  </ul>
                </section>
              </>
            );
          }}
        </QueryView>
      )}
    </div>
  );
}
