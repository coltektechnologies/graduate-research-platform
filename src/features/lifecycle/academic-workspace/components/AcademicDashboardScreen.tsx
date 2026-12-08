import { Link } from 'react-router-dom';
import { buttonClasses, Card, CardHeader, MetricCard, PageHeader, Panel, QueryView, SkeletonCards } from '@/shared/components/ui';
import { formatRelativeDay } from '@/shared/utils/format';
import { staggerStyle } from '@/shared/utils/stagger';
import { academicNow } from '@/features/lifecycle/academic-workspace/api/academicApi';
import { DASHBOARD_TEXT, WORK_KIND_LABELS } from '@/features/lifecycle/academic-workspace/content';
import { useAcademicDashboard } from '@/features/lifecycle/academic-workspace/hooks';
import type { LinksProps } from '@/features/lifecycle/academic-workspace/types';
import { DueBadge } from './work';
import { workHref } from './workLinks';

const TEXT = DASHBOARD_TEXT;

/** Supervision or department workload and items needing action (Figma AI01). */
export function AcademicDashboardScreen({ links }: LinksProps) {
  const dashboard = useAcademicDashboard();

  return (
    <QueryView query={dashboard} loading={<SkeletonCards count={3} />}>
      {(data) => {
        const department = data.scope === 'department';
        const { institution } = data;
        const urgent = data.work.filter((item) => item.attention === 'overdue' || item.attention === 'due_soon').length;
        return (
          <div className="flex flex-col gap-6">
            <PageHeader title={TEXT.title} description={department && data.department ? TEXT.department(data.department, institution) : TEXT.supervision(institution)} />

            {data.work.length > 0 ? (
              <Panel
                tone="warning"
                title={TEXT.attentionTitle(data.work.length)}
                className="animate-rise"
                actions={
                  <Link to={links.reviews} className={buttonClasses({})}>
                    {TEXT.openQueue}
                  </Link>
                }
              >
                <span className="text-fg">{TEXT.attentionText(urgent, data.work.length - urgent)}</span>
              </Panel>
            ) : (
              <Panel tone="success" title={TEXT.allClearTitle} className="animate-rise">
                {TEXT.allClearText}
              </Panel>
            )}

            <div className="stagger grid grid-cols-1 gap-4 md:grid-cols-3">
              <MetricCard
                style={staggerStyle(0)}
                label={department ? TEXT.metrics.departmentStudents : TEXT.metrics.students}
                value={data.caseCount}
                delta={TEXT.metrics.needAttention(data.casesNeedingAttention)}
                href={links.students}
              />
              {department ? (
                <MetricCard style={staggerStyle(1)} label={TEXT.metrics.clearances} value={data.pendingClearances} delta={TEXT.metrics.cleared(data.clearedRecently)} href={links.reviews} />
              ) : (
                <MetricCard style={staggerStyle(1)} label={TEXT.metrics.reviews} value={data.pendingReviews} delta={TEXT.metrics.dueSoon(data.reviewsDueSoon)} href={links.reviews} />
              )}
              <MetricCard style={staggerStyle(2)} label={TEXT.metrics.corrections} value={data.corrections} delta={TEXT.metrics.waiting(data.correctionsAwaitingVerification)} href={links.reviews} />
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
              <section className="flex flex-col gap-3">
                <h2 className="type-section text-fg">{TEXT.needsAttention}</h2>
                {data.work.length === 0 ? (
                  <Card padding="lg">
                    <p className="type-body text-fg-muted">{TEXT.noWork}</p>
                  </Card>
                ) : (
                  <ol className="stagger flex flex-col gap-3">
                    {data.work.slice(0, 5).map((item, index) => (
                      <li key={item.id} style={staggerStyle(index)}>
                        <Link to={workHref(item, links)} className="block rounded-md focus-visible:outline-primary">
                          <Card padding="md" interactive className="grid grid-cols-1 gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] sm:items-center">
                            <span className="type-body-medium text-fg">{item.studentName}</span>
                            <span className="flex flex-col">
                              <span className="type-body text-fg-muted">{item.label}</span>
                              <span className="type-caption text-fg-subtle">{WORK_KIND_LABELS[item.kind]}</span>
                            </span>
                            <DueBadge attention={item.attention} dueAt={item.dueAt} kind={item.kind} />
                          </Card>
                        </Link>
                      </li>
                    ))}
                  </ol>
                )}
              </section>
              <Card padding="lg" className="self-start">
                <CardHeader title={TEXT.recentActivity} />
                {data.activity.length === 0 ? (
                  <p className="type-body text-fg-muted">{TEXT.noActivity}</p>
                ) : (
                  <ul className="flex flex-col gap-4">
                    {data.activity.map((item) => (
                      <li key={item.id} className="flex flex-col gap-0.5">
                        <span className="type-label text-fg">{item.text}</span>
                        <span className="type-caption text-fg-muted">{`${item.studentName} · ${formatRelativeDay(item.at, academicNow(), 'yesterday')}`}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
            </div>
          </div>
        );
      }}
    </QueryView>
  );
}
