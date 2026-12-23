import { Link } from 'react-router-dom';
import { buttonClasses, Card, CardHeader, PageHeader, Panel, QueryView, SkeletonDetail, StatusBadge } from '@/shared/components/ui';
import { formatDate, formatDateRange, formatNumber } from '@/shared/utils/format';
import { COMMON_TEXT } from '@/features/platform/platform-admin/content/common';
import { DETAIL_TEXT } from '@/features/platform/platform-admin/content/institutions';
import { useInstitution } from '@/features/platform/platform-admin/hooks';
import type { InstitutionView, LinksProps } from '@/features/platform/platform-admin/types';
import { LifecycleBadge, ReadinessBadge } from '../common/badges';

const TEXT = DETAIL_TEXT;
const ADMIN_TONES = { invited: 'warning', active: 'success', expired: 'danger' } as const;

export interface InstitutionDetailScreenProps extends LinksProps {
  institutionId: string;
}

function LifecyclePanel({ institution, links }: { institution: InstitutionView } & LinksProps) {
  const { pilot } = institution;

  if (institution.lifecycle === 'pilot' && pilot && institution.pilotDaysRemaining !== null) {
    const expired = institution.pilotTiming === 'expired';
    return (
      <Panel
        tone={expired ? 'danger' : 'info'}
        title={TEXT.pilotTitle}
        actions={
          <Link to={expired ? links.pilotDecision(institution.id) : links.pilot(institution.id)} className={buttonClasses({ variant: 'secondary' })}>
            {TEXT.managePilot}
          </Link>
        }
      >
        <div className="flex flex-col gap-3">
          <p className="type-section text-fg">{formatDateRange(pilot.start, pilot.end)}</p>
          <div className="flex flex-wrap items-center gap-3">
            <StatusBadge tone={expired ? 'danger' : institution.pilotTiming === 'ending_soon' ? 'warning' : 'info'} dot pulse={!expired}>
              {expired ? COMMON_TEXT.expiredAgo(Math.abs(institution.pilotDaysRemaining)) : COMMON_TEXT.daysRemaining(institution.pilotDaysRemaining)}
            </StatusBadge>
            <span className="type-caption text-fg-muted">{expired ? TEXT.pilotDecisionNote : TEXT.pilotNote}</span>
          </div>
        </div>
      </Panel>
    );
  }

  if (institution.lifecycle === 'onboarding') {
    return (
      <Panel
        tone="warning"
        title={TEXT.lifecycleTitle}
        actions={
          <Link to={links.onboarding(institution.id)} className={buttonClasses({ variant: 'secondary' })}>
            {TEXT.openOnboarding}
          </Link>
        }
      >
        {TEXT.onboardingNote}
      </Panel>
    );
  }

  const note =
    institution.lifecycle === 'suspended' && institution.suspension
      ? TEXT.suspendedSince(formatDate(institution.suspension.at))
      : institution.lifecycle === 'closed' && institution.closure
        ? TEXT.closedOn(formatDate(institution.closure.effectiveDate))
        : institution.pilot?.decidedAt || institution.createdAt
          ? TEXT.activeSince(formatDate(institution.pilot?.decidedAt || institution.createdAt))
          : '';

  return (
    <Panel tone={institution.lifecycle === 'suspended' ? 'danger' : institution.lifecycle === 'closed' ? 'neutral' : 'success'} title={TEXT.lifecycleTitle}>
      <div className="flex flex-wrap items-center gap-3">
        <LifecycleBadge lifecycle={institution.lifecycle} />
        {note && <span>{note}</span>}
      </div>
    </Panel>
  );
}

/** One tenant's lifecycle, admin handoff and configuration readiness. */
export function InstitutionDetailScreen({ institutionId, links }: InstitutionDetailScreenProps) {
  const institution = useInstitution(institutionId);

  return (
    <QueryView query={institution} loading={<SkeletonDetail />}>
      {(item) => (
        <div className="flex flex-col gap-5">
          <PageHeader
            breadcrumbs={[{ label: COMMON_TEXT.institutions, to: links.institutions }, { label: item.shortName }]}
            title={item.name}
            description={TEXT.tenantKey(item.tenantKey, item.country)}
            actions={<LifecycleBadge lifecycle={item.lifecycle} />}
          />

          <div className="animate-rise">
            <LifecyclePanel institution={item} links={links} />
          </div>

          <div className="stagger grid grid-cols-1 gap-4 md:grid-cols-2">
            <Card className="flex flex-col gap-4">
              <CardHeader className="mb-0" title={TEXT.adminTitle} />
              <div className="flex flex-col gap-0.5">
                {item.primaryAdmin.name && <p className="type-card-heading text-fg">{item.primaryAdmin.name}</p>}
                {item.primaryAdmin.email && <p className="type-caption text-fg-muted">{item.primaryAdmin.email}</p>}
                {item.primaryAdmin.title && <p className="type-caption text-fg-muted">{item.primaryAdmin.title}</p>}
              </div>
              <div className="mt-auto flex flex-wrap items-center justify-between gap-3">
                <StatusBadge tone={ADMIN_TONES[item.primaryAdmin.state]} dot>
                  {TEXT.adminStates[item.primaryAdmin.state]}
                </StatusBadge>
                {item.lifecycle !== 'closed' && (
                  <Link to={links.initialAdmin(item.id)} className={buttonClasses({ variant: 'secondary', size: 'sm' })}>
                    {TEXT.replaceAdmin}
                  </Link>
                )}
              </div>
            </Card>

            <Card className="flex flex-col gap-4">
              <CardHeader className="mb-0" title={TEXT.readinessTitle} />
              <dl className="flex flex-col gap-3">
                {(Object.keys(TEXT.readiness) as (keyof typeof TEXT.readiness)[]).filter((key) => !item.partial || key === 'academicStructure').map((key) => (
                  <div key={key} className="flex items-center justify-between gap-3">
                    <dt className="type-caption text-fg-muted">{TEXT.readiness[key]}</dt>
                    <dd>
                      <ReadinessBadge state={item.readiness[key]} />
                    </dd>
                  </div>
                ))}
              </dl>
              {!item.partial && (
              <div className="mt-auto grid grid-cols-2 gap-3 border-t border-border pt-3 type-caption">
                <p className="flex flex-col">
                  <span className="text-fg-muted">{TEXT.users}</span>
                  <span className="type-card-heading text-fg tabular-nums">{formatNumber(item.users)}</span>
                </p>
                <p className="flex flex-col">
                  <span className="text-fg-muted">{TEXT.cases}</span>
                  <span className="type-card-heading text-fg tabular-nums">{formatNumber(item.researchCases)}</span>
                </p>
              </div>
              )}
            </Card>
          </div>

          {item.lifecycle !== 'closed' && item.lifecycle !== 'onboarding' && (
            <Card className="flex animate-rise flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-col gap-1">
                <p className="type-card-heading text-fg">{TEXT.actionsTitle}</p>
                <p className="type-caption text-fg-muted">{TEXT.actionsText}</p>
              </div>
              <div className="flex shrink-0 flex-wrap gap-2">
                <Link to={links.suspension(item.id)} className={buttonClasses({ variant: 'secondary', size: 'sm' })}>
                  {item.lifecycle === 'suspended' ? TEXT.reactivate : TEXT.suspend}
                </Link>
                <Link to={links.closure(item.id)} className={buttonClasses({ variant: 'danger', size: 'sm' })}>
                  {TEXT.close}
                </Link>
              </div>
            </Card>
          )}

          <Panel title={TEXT.contextTitle} className="animate-rise">
            <div className="flex flex-col gap-3">
              <p>{TEXT.contextText}</p>
              <Link to={links.history(item.id)} className="inline-flex w-fit items-center gap-1 type-label text-primary hover:underline">
                {TEXT.history}
              </Link>
            </div>
          </Panel>
        </div>
      )}
    </QueryView>
  );
}
