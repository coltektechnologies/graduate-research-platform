import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, buttonClasses, Card, CardHeader, EmptyState, PageHeader, Panel, QueryView, StatusBadge, Timeline } from '@/shared/components/ui';
import { formatDate, formatDateRange } from '@/shared/utils/format';
import { COMMON_TEXT, PILOT_TIMING_LABELS } from '@/features/platform/platform-admin/content/common';
import { PILOT_TEXT } from '@/features/platform/platform-admin/content/institutions';
import { useInstitution } from '@/features/platform/platform-admin/hooks';
import type { LinksProps } from '@/features/platform/platform-admin/types';
import { DetailSkeleton } from '../common/DetailSkeleton';
import { PilotExpiredDialog } from './PilotExpiredDialog';

const TEXT = PILOT_TEXT;

export interface PilotDetailScreenProps extends LinksProps {
  institutionId: string;
}

/** Pilot window, decision state and pilot history for one tenant. */
export function PilotDetailScreen({ institutionId, links }: PilotDetailScreenProps) {
  const institution = useInstitution(institutionId);
  const [deciding, setDeciding] = useState(false);

  return (
    <QueryView query={institution} loading={<DetailSkeleton />}>
      {(item) => {
        const pilot = item.pilot;
        const breadcrumbs = [
          { label: COMMON_TEXT.institutions, to: links.institutions },
          { label: item.shortName, to: links.institution(item.id) },
          { label: TEXT.title(item.shortName) },
        ];

        if (!pilot || item.pilotTiming === null || item.pilotDaysRemaining === null) {
          return (
            <div className="flex flex-col gap-5">
              <PageHeader breadcrumbs={breadcrumbs} title={TEXT.title(item.shortName)} />
              <EmptyState icon="calendar" title={TEXT.notPilot} />
            </div>
          );
        }

        const expired = item.pilotTiming === 'expired';
        const pilotEvents = item.history
          .filter((event) => /pilot|tenant created/i.test(event.title))
          .map((event) => ({ id: event.id, time: formatDate(event.at), title: event.title, detail: `${event.actor} · ${event.note}`, tone: 'info' as const }));

        return (
          <div className="flex flex-col gap-5">
            <PageHeader
              breadcrumbs={breadcrumbs}
              title={TEXT.title(item.shortName)}
              description={TEXT.description}
              actions={
                <StatusBadge tone={expired ? 'danger' : item.pilotTiming === 'ending_soon' ? 'warning' : 'info'} dot pulse={!expired}>
                  {expired ? COMMON_TEXT.expiredAgo(Math.abs(item.pilotDaysRemaining)) : COMMON_TEXT.daysRemaining(item.pilotDaysRemaining)}
                </StatusBadge>
              }
            />

            <Panel tone={expired ? 'danger' : 'info'} title={TEXT.windowTitle} className="animate-rise">
              <div className="flex flex-col gap-2">
                <p className="type-display text-fg">{formatDateRange(pilot.start, pilot.originalEnd)}</p>
                <p>{TEXT.derived(PILOT_TIMING_LABELS[item.pilotTiming])}</p>
                {pilot.end !== pilot.originalEnd && <p className="type-body-medium text-fg">{TEXT.currentEnd(formatDate(pilot.end))}</p>}
                <p className="type-caption">{TEXT.windowNote}</p>
              </div>
            </Panel>

            <div className="stagger grid grid-cols-1 gap-4 md:grid-cols-2">
              <Card className="flex flex-col gap-4">
                <CardHeader className="mb-0" title={TEXT.decisionTitle} />
                <StatusBadge tone={expired ? 'danger' : 'neutral'} dot>
                  {expired ? TEXT.decisionRequired : TEXT.decisionNone}
                </StatusBadge>
                <p className="type-caption text-fg-muted">{TEXT.decisionText}</p>
                <div className="mt-auto flex flex-wrap gap-2">
                  {expired ? (
                    <Button size="sm" onClick={() => setDeciding(true)}>
                      {TEXT.manageDecision}
                    </Button>
                  ) : (
                    <>
                      <Link to={links.pilotDecision(item.id)} className={buttonClasses({ variant: 'secondary', size: 'sm' })}>
                        {TEXT.manageDecision}
                      </Link>
                      <Link to={links.convertPilot(item.id)} className={buttonClasses({ size: 'sm' })}>
                        {TEXT.convertNow}
                      </Link>
                    </>
                  )}
                </div>
              </Card>
              <Card className="flex flex-col gap-4">
                <CardHeader className="mb-0" title={TEXT.continuityTitle} />
                <p className="type-caption text-fg-muted">{TEXT.continuityText}</p>
                <StatusBadge tone="success" className="mt-auto">
                  {TEXT.continuityBadge}
                </StatusBadge>
              </Card>
            </div>

            <Card className="animate-rise">
              <CardHeader title={TEXT.historyTitle} />
              <Timeline
                items={[
                  ...pilot.extensions.map((extension) => ({
                    id: extension.id,
                    time: formatDate(extension.recordedAt),
                    title: TEXT.extension(formatDate(extension.previousEnd), formatDate(extension.newEnd)),
                    detail: `${extension.recordedBy} · ${extension.reason}`,
                    tone: 'warning' as const,
                  })),
                  ...pilotEvents,
                ]}
              />
            </Card>

            <PilotExpiredDialog open={deciding} onClose={() => setDeciding(false)} institutionId={item.id} shortName={item.shortName} links={links} />
          </div>
        );
      }}
    </QueryView>
  );
}
