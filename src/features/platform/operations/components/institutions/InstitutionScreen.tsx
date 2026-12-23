import { HealthSignalBadge, LifecycleBadge } from '@/shared/components/platform';
import { Card, CardHeader, DescriptionList, PageHeader, Panel, QueryView, SkeletonDetail, StatusBadge, Timeline } from '@/shared/components/ui';
import type { InstitutionReadiness, ReadinessState } from '@/shared/types/platform';
import type { BadgeTone } from '@/shared/components/ui/variants';
import { formatDate, formatDateRange } from '@/shared/utils/format';
import { staggerStyle } from '@/shared/utils/stagger';
import { INSTITUTION_TEXT, INSTITUTIONS_TEXT, OV_COMMON, READINESS_ITEM_LABELS, READINESS_STATE_LABELS } from '@/features/platform/operations/content';
import { useInstitution } from '@/features/platform/operations/hooks';
import type { LinksProps } from '@/features/platform/operations/types';
import { ReadOnlyNotice } from '@/features/platform/operations/components/common/ReadOnlyNotice';

const TEXT = INSTITUTION_TEXT;
const READINESS_TONES: Record<ReadinessState, BadgeTone> = { configured: 'success', pending: 'neutral', needs_action: 'warning' };

export interface InstitutionScreenProps extends LinksProps {
  institutionId: string;
}

/** Read-only institution summary: profile, pilot, readiness, health and history. */
export function InstitutionScreen({ institutionId, links }: InstitutionScreenProps) {
  const institution = useInstitution(institutionId);

  return (
    <QueryView query={institution} loading={<SkeletonDetail />}>
      {(item) => (
        <div className="flex flex-col gap-5">
          <PageHeader
            breadcrumbs={[{ label: INSTITUTIONS_TEXT.title, to: links.institutions }, { label: item.shortName }]}
            eyebrow={item.shortName}
            title={item.name}
            description={item.region}
            actions={
              <>
                <LifecycleBadge lifecycle={item.lifecycle} />
                <ReadOnlyNotice />
              </>
            }
          />
          <div className="stagger grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
            <Card>
              <CardHeader title={TEXT.profileTitle} />
              <DescriptionList
                items={[
                  { label: TEXT.fields.tenantKey, value: item.tenantKey },
                  { label: TEXT.fields.region, value: item.region },
                  { label: TEXT.fields.created, value: item.createdAt ? formatDate(item.createdAt) : '' },
                  { label: TEXT.fields.admin, value: item.adminActive ? TEXT.adminActive : TEXT.adminPending },
                  { label: TEXT.fields.users, value: item.partial ? '' : item.users.toLocaleString() },
                  { label: TEXT.fields.cases, value: item.partial ? '' : item.researchCases.toLocaleString() },
                  { label: TEXT.fields.tickets, value: item.partial ? '' : item.openTickets },
                ].filter((row) => row.value !== '')}
              />
            </Card>
            {!item.partial && (
            <div className="flex flex-col gap-4">
              <Card className="flex flex-col gap-3">
                <CardHeader className="mb-0" title={TEXT.healthTitle} actions={<HealthSignalBadge signal={item.health} />} />
                <p className="type-body text-fg-muted">{item.healthNote}</p>
              </Card>
              <Card className="flex flex-col gap-3">
                <CardHeader className="mb-0" title={TEXT.readinessTitle} />
                <ul className="stagger flex flex-col gap-2">
                  {(Object.keys(READINESS_ITEM_LABELS) as (keyof InstitutionReadiness)[]).map((key, index) => (
                    <li key={key} style={staggerStyle(index)} className="flex items-center justify-between gap-3 type-body text-fg">
                      {READINESS_ITEM_LABELS[key]}
                      <StatusBadge size="sm" tone={READINESS_TONES[item.readiness[key]]}>
                        {READINESS_STATE_LABELS[item.readiness[key]]}
                      </StatusBadge>
                    </li>
                  ))}
                </ul>
              </Card>
            </div>
            )}
          </div>
          {item.pilot && (
            <Card className="animate-rise">
              <CardHeader title={TEXT.pilotTitle} />
              <DescriptionList
                items={[
                  { label: TEXT.pilotRange, value: formatDateRange(item.pilot.start, item.pilot.end) },
                  { label: TEXT.pilotDecision, value: TEXT.decisions[item.pilot.decision] },
                  { label: TEXT.pilotExtensions, value: item.pilot.extensions.length },
                ]}
              />
            </Card>
          )}
          <Card className="animate-rise">
            <CardHeader title={TEXT.historyTitle} />
            {item.history.length === 0 ? (
              <p className="type-caption text-fg-muted">{TEXT.historyEmpty}</p>
            ) : (
              <Timeline
                items={[...item.history]
                  .sort((a, b) => b.at.localeCompare(a.at))
                  .map((event) => ({ id: event.id, time: formatDate(event.at), title: event.title, description: `${event.actor} · ${event.actorRole}`, tone: 'info' as const }))}
              />
            )}
          </Card>
          <Panel size="sm">{OV_COMMON.readOnlyText}</Panel>
        </div>
      )}
    </QueryView>
  );
}
