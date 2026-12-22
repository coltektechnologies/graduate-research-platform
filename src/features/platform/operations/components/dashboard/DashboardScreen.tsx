import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AuditCategoryBadge, HEALTH_SIGNAL_LABELS, HealthSignalBadge, LIFECYCLE_LABELS, LifecycleBadge, PlatformStatusBanner } from '@/shared/components/platform';
import { Button, Card, CardHeader, ConfirmDialog, MetricCard, PageHeader, QueryView, Skeleton, SkeletonCards, StatusBadge } from '@/shared/components/ui';
import { useToast } from '@/shared/hooks/useToast';
import type { InstitutionLifecycle } from '@/shared/types/platform';
import { cn } from '@/shared/utils/cn';
import { downloadText, toCsv } from '@/shared/utils/csv';
import { formatRelativeDay } from '@/shared/utils/format';
import { staggerStyle } from '@/shared/utils/stagger';
import { listInstitutions, operationsNow } from '@/features/platform/operations/api/operationsApi';
import { DASHBOARD_TEXT, OV_COMMON } from '@/features/platform/operations/content';
import { useOperationsDashboard } from '@/features/platform/operations/hooks';
import type { LinksProps } from '@/features/platform/operations/types';
import { APP_CONFIG } from '@/shared/config/app';

/** The backend does not report user or case totals, so those cards show in preview only. */
const MOCK_ONLY = APP_CONFIG.useMocks;

const TEXT = DASHBOARD_TEXT;

const BAR_TONES: Record<InstitutionLifecycle, string> = {
  onboarding: 'bg-warning',
  pilot: 'bg-info',
  active: 'bg-success',
  suspended: 'bg-danger',
  closed: 'bg-fg-subtle',
};

function ExportSummary() {
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);

  const run = async () => {
    setPending(true);
    const institutions = await listInstitutions();
    downloadText(
      TEXT.exportFile,
      toCsv(
        TEXT.exportColumns,
        institutions.map((item) => [
          item.name,
          item.shortName,
          LIFECYCLE_LABELS[item.lifecycle],
          item.partial ? '' : HEALTH_SIGNAL_LABELS[item.health],
          item.partial ? '' : item.users,
          item.partial ? '' : item.researchCases,
          item.partial ? '' : item.openTickets,
        ]),
      ),
    );
    setPending(false);
    setOpen(false);
    toast.success(TEXT.exported);
  };

  return (
    <>
      <Button variant="secondary" size="sm" leftIcon="download" onClick={() => setOpen(true)}>
        {TEXT.export}
      </Button>
      <ConfirmDialog
        open={open}
        onClose={() => setOpen(false)}
        onConfirm={() => void run()}
        pending={pending}
        tone="info"
        icon="download"
        title={TEXT.exportTitle}
        description={TEXT.exportText}
        confirmLabel={TEXT.exportConfirm}
        cancelLabel={OV_COMMON.cancel}
      />
    </>
  );
}

/** Read-only platform overview for operations staff. */
export function DashboardScreen({ links }: LinksProps) {
  const dashboard = useOperationsDashboard();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={TEXT.title}
        description={TEXT.description}
        actions={
          <>
            <StatusBadge tone="neutral">
              {OV_COMMON.readOnly}
            </StatusBadge>
            <ExportSummary />
          </>
        }
      />
      <QueryView
        query={dashboard}
        loading={
          <div className="flex flex-col gap-6">
            <Skeleton className="h-24 w-full rounded-md" />
            <SkeletonCards />
          </div>
        }
      >
        {(data) => (
          <div className="flex flex-col gap-6">
            <PlatformStatusBanner services={data.services} refreshedAt={data.refreshedAt} refreshing={dashboard.refreshing} onRefresh={dashboard.refetch} />
            <div className="stagger grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <MetricCard style={staggerStyle(0)} icon="institutions" label={TEXT.metrics.institutions} value={data.total} href={links.institutions} />
              {MOCK_ONLY && <MetricCard style={staggerStyle(1)} icon="users" label={TEXT.metrics.users} value={data.users} />}
              {MOCK_ONLY && <MetricCard style={staggerStyle(2)} icon="researchCases" label={TEXT.metrics.cases} value={data.researchCases} />}
              <MetricCard
                style={staggerStyle(3)}
                icon="health"
                label={TEXT.metrics.incidents}
                value={data.activeIncidents.length}
                href={links.health}
                badge={
                  data.activeIncidents.length === 0 ? (
                    <StatusBadge size="sm" tone="success">
                      {TEXT.noIncidents}
                    </StatusBadge>
                  ) : undefined
                }
              />
            </div>
            <div className="stagger grid grid-cols-1 gap-4 lg:grid-cols-2">
              <Card>
                <CardHeader title={TEXT.portfolioTitle} />
                <ul className="flex flex-col gap-3">
                  {(Object.keys(data.byLifecycle) as InstitutionLifecycle[]).map((lifecycle, index) => (
                    <li key={lifecycle} className="grid grid-cols-[7rem_minmax(0,1fr)_2rem] items-center gap-3">
                      <span className="type-caption text-fg-muted">{LIFECYCLE_LABELS[lifecycle]}</span>
                      <div className="h-2 overflow-hidden rounded-pill bg-surface-muted">
                        <div
                          style={{ ...staggerStyle(index), width: `${data.total ? (data.byLifecycle[lifecycle] / data.total) * 100 : 0}%` }}
                          className={cn('animate-grow-x h-full origin-left rounded-pill', BAR_TONES[lifecycle])}
                        />
                      </div>
                      <span className="text-right type-label text-fg tabular-nums">{data.byLifecycle[lifecycle]}</span>
                    </li>
                  ))}
                </ul>
              </Card>
              <Card>
                <CardHeader title={TEXT.attentionTitle} />
                {data.attention.length === 0 ? (
                  <p className="type-caption text-fg-muted">{TEXT.attentionEmpty}</p>
                ) : (
                  <ul className="flex flex-col gap-2">
                    {data.attention.map((item) => (
                      <li key={item.id}>
                        <Link
                          to={links.institution(item.id)}
                          className="flex items-center justify-between gap-3 rounded-sm border border-border p-3 transition-[border-color,transform] duration-150 hover:-translate-y-px hover:border-border-strong"
                        >
                          <div className="flex min-w-0 flex-col">
                            <span className="type-label text-fg">{item.shortName}</span>
                            {item.healthNote && <span className="truncate type-caption text-fg-muted">{item.healthNote}</span>}
                          </div>
                          {item.lifecycle === 'suspended' || item.partial ? <LifecycleBadge lifecycle={item.lifecycle} size="sm" /> : <HealthSignalBadge signal={item.health} size="sm" />}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
            </div>
            <Card>
              <CardHeader
                title={TEXT.recentTitle}
                actions={
                  <Link to={links.audit} className="inline-flex items-center gap-1 type-label text-primary hover:underline">
                    {TEXT.allEvents}
                  </Link>
                }
              />
              <ul className="stagger flex flex-col divide-y divide-border">
                {data.recentEvents.map((event, index) => (
                  <li key={event.id} style={staggerStyle(index)}>
                    <Link to={links.auditEvent(event.id)} className="flex items-center justify-between gap-3 py-3 hover:text-primary">
                      <div className="flex min-w-0 flex-col">
                        <span className="truncate type-body-medium text-fg">{event.action}</span>
                        <span className="truncate type-caption text-fg-muted">
                          {`${formatRelativeDay(event.at, operationsNow(), OV_COMMON.yesterday)} · ${event.actorName} · ${event.targetLabel}`}
                        </span>
                      </div>
                      <AuditCategoryBadge event={event} />
                    </Link>
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        )}
      </QueryView>
    </div>
  );
}
