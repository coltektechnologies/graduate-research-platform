import { Link } from 'react-router-dom';
import { buttonClasses, EmptyState, ListRow, MetricCard, PageHeader, Panel, QueryView, SkeletonCards, SkeletonList } from '@/shared/components/ui';
import { formatDateRange } from '@/shared/utils/format';
import { staggerStyle } from '@/shared/utils/stagger';
import { COMMON_TEXT } from '@/features/platform/platform-admin/content/common';
import { PORTFOLIO_TEXT } from '@/features/platform/platform-admin/content/institutions';
import { usePilotPortfolio } from '@/features/platform/platform-admin/hooks';
import type { InstitutionView, LinksProps } from '@/features/platform/platform-admin/types';
import { PilotTimingBadge } from '../common/badges';

const TEXT = PORTFOLIO_TEXT;

const remainingText = (item: InstitutionView): string => {
  const days = item.pilotDaysRemaining ?? 0;
  if (item.pilotTiming === 'upcoming') return COMMON_TEXT.startsIn(item.pilotStartsIn ?? 0);
  if (item.pilotTiming === 'expired') return COMMON_TEXT.expiredAgo(Math.abs(days));
  return COMMON_TEXT.daysRemaining(days);
};

/** Every pilot, sorted by how soon it ends. */
export function PilotPortfolioScreen({ links }: LinksProps) {
  const portfolio = usePilotPortfolio();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader breadcrumbs={[{ label: COMMON_TEXT.institutions, to: links.institutions }, { label: TEXT.title }]} title={TEXT.title} description={TEXT.description} />
      <QueryView
        query={portfolio}
        loading={
          <div className="flex flex-col gap-6">
            <SkeletonCards />
            <SkeletonList />
          </div>
        }
      >
        {(data) => (
          <div className="flex flex-col gap-6">
            <div className="stagger grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <MetricCard style={staggerStyle(0)} label={TEXT.metrics.active} value={data.activePilots} />
              <MetricCard style={staggerStyle(1)} label={TEXT.metrics.ending} value={data.endingSoon} />
              <MetricCard style={staggerStyle(2)} label={TEXT.metrics.expired} value={data.expired} />
              <MetricCard style={staggerStyle(3)} label={TEXT.metrics.converted} value={data.convertedThisQuarter} />
            </div>
            {data.pilots.length === 0 ? (
              <EmptyState icon="calendar" title={TEXT.emptyTitle} description={TEXT.emptyText} />
            ) : (
              <div className="stagger flex flex-col gap-2.5">
                {data.pilots.map((item, index) => (
                  <ListRow
                    key={item.id}
                    style={staggerStyle(index)}
                    title={item.shortName}
                    subtitle={item.name}
                    columns="minmax(0,1.6fr) minmax(0,1.2fr) minmax(0,1fr) minmax(0,1fr) auto"
                    meta={[item.pilot ? formatDateRange(item.pilot.start, item.pilot.end) : '—', remainingText(item)]}
                    badges={item.pilotTiming && <PilotTimingBadge timing={item.pilotTiming} />}
                    action={
                      <Link
                        to={item.pilotTiming === 'expired' ? links.pilotDecision(item.id) : links.pilot(item.id)}
                        className={buttonClasses({ variant: 'secondary', size: 'sm' })}
                      >
                        {TEXT.openPilot}
                      </Link>
                    }
                  />
                ))}
              </div>
            )}
            <Panel size="sm">{TEXT.note}</Panel>
          </div>
        )}
      </QueryView>
    </div>
  );
}
