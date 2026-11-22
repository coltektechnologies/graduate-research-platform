import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '@/shared/components/icons';
import { TICKET_CATEGORY_LABELS } from '@/shared/components/platform';
import { buttonClasses, EmptyState, ListRow, PageHeader, QueryView, SegmentedControl, SkeletonList } from '@/shared/components/ui';
import { formatRelativeDay } from '@/shared/utils/format';
import { isTicketOpen } from '@/shared/utils/platform';
import { staggerStyle } from '@/shared/utils/stagger';
import { helpNow } from '@/features/platform/help-support/api/helpApi';
import { HELP_COMMON, HOME_TEXT, REQUESTS_TEXT, ROUTE_LABELS } from '@/features/platform/help-support/content';
import { useMyRequests } from '@/features/platform/help-support/hooks';
import type { HelpRequest, LinksProps } from '@/features/platform/help-support/types';
import { RequestStatusBadge } from './RequestStatusBadge';

const TEXT = REQUESTS_TEXT;
type Filter = keyof typeof TEXT.filters;
const FILTERS = Object.keys(TEXT.filters) as Filter[];

const MATCHES: Record<Filter, (request: HelpRequest) => boolean> = {
  open: (request) => isTicketOpen(request),
  resolved: (request) => !isTicketOpen(request),
  all: () => true,
};

/** Requests the signed-in user has sent. */
export function RequestsScreen({ links }: LinksProps) {
  const requests = useMyRequests();
  const [filter, setFilter] = useState<Filter>('open');
  const filtered = useMemo(() => (requests.data ?? []).filter(MATCHES[filter]), [requests.data, filter]);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        breadcrumbs={[{ label: HELP_COMMON.title, to: links.home }, { label: TEXT.title }]}
        title={TEXT.title}
        description={TEXT.description}
        actions={
          <Link to={links.newRequest} className={buttonClasses({ size: 'sm' })}>
            <Icon name="plus" size="sm" />
            {HOME_TEXT.newRequest}
          </Link>
        }
      />
      <QueryView
        query={requests}
        loading={<SkeletonList rows={3} />}
        isEmpty={(list) => list.length === 0}
        empty={
          <EmptyState
            icon="inbox"
            title={TEXT.emptyTitle}
            description={TEXT.emptyText}
            action={
              <Link to={links.newRequest} className={buttonClasses({ size: 'sm' })}>
                {HOME_TEXT.newRequest}
              </Link>
            }
          />
        }
      >
        {(list) => (
          <div className="flex flex-col gap-4">
            <SegmentedControl
              ariaLabel={TEXT.filterLabel}
              options={FILTERS.map((value) => ({ value, label: TEXT.filters[value], count: list.filter(MATCHES[value]).length }))}
              value={filter}
              onChange={setFilter}
            />
            {filtered.length === 0 ? (
              <EmptyState filtered onClearFilters={() => setFilter('all')} />
            ) : (
              <div key={filter} className="stagger flex flex-col gap-2.5">
                {filtered.map((request, index) => (
                  <ListRow
                    key={request.id}
                    to={links.request(request.id)}
                    style={staggerStyle(index)}
                    overline={`${request.reference} · ${formatRelativeDay(request.updatedAt, helpNow(), HELP_COMMON.yesterday)}`}
                    title={request.title}
                    subtitle={TICKET_CATEGORY_LABELS[request.category]}
                    meta={[<span key="route">{ROUTE_LABELS[request.route]}</span>]}
                    badges={<RequestStatusBadge status={request.status} />}
                    action={<span className={buttonClasses({ variant: 'secondary', size: 'sm' })}>{HELP_COMMON.open}</span>}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </QueryView>
    </div>
  );
}
