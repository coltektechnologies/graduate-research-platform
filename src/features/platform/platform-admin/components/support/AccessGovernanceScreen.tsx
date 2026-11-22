import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ACCESS_STATUS_LABELS } from '@/shared/components/platform';
import { Button, buttonClasses, DescriptionList, Dialog, EmptyState, ListRow, PageHeader, Panel, QueryView, SegmentedControl } from '@/shared/components/ui';
import type { AccessRequestStatus } from '@/shared/types/platform';
import { formatDateTime, formatTime } from '@/shared/utils/format';
import { staggerStyle } from '@/shared/utils/stagger';
import type { AccessRequestView } from '@/features/platform/platform-admin/api/supportApi';
import { ACCESS_TEXT, SUPPORT_TEXT } from '@/features/platform/platform-admin/content/support';
import { useAccessRequests } from '@/features/platform/platform-admin/hooks';
import type { LinksProps } from '@/features/platform/platform-admin/types';
import { AccessStatusBadge } from '../common/badges';

const TEXT = ACCESS_TEXT;
type Filter = keyof typeof TEXT.filters;

const FILTER_STATUSES: Record<Filter, AccessRequestStatus[]> = {
  pending: ['pending'],
  active: ['active'],
  revoked: ['revoked', 'rejected', 'ended'],
  expired: ['expired'],
};

function AccessDetail({ request, onClose, links }: { request: AccessRequestView | null; onClose: () => void } & LinksProps) {
  return (
    <Dialog
      open={request !== null}
      onClose={onClose}
      size="lg"
      title={request ? TEXT.detailTitle(request.reference) : ''}
      footer={
        request && (
          <>
            <Button variant="secondary" onClick={onClose}>
              {TEXT.close}
            </Button>
            <Link to={links.supportTicket(request.ticketId)} className={buttonClasses({})} onClick={onClose}>
              {TEXT.openTicket}
            </Link>
          </>
        )
      }
    >
      {request && (
        <div className="flex flex-col gap-4">
          <AccessStatusBadge status={request.status} />
          <DescriptionList
            items={[
              { label: TEXT.detail.institution, value: request.institutionShortName },
              { label: TEXT.detail.requester, value: request.requesterName },
              { label: TEXT.detail.ticket, value: request.ticketReference },
              { label: TEXT.detail.module, value: request.module },
              { label: TEXT.detail.case, value: request.caseRef },
              { label: TEXT.detail.scope, value: request.scope },
              { label: TEXT.detail.duration, value: TEXT.minutes(request.durationMinutes) },
              { label: TEXT.detail.requested, value: formatDateTime(request.requestedAt) },
              {
                label: TEXT.detail.decision,
                value: request.decidedBy ? `${ACCESS_STATUS_LABELS[request.status]} · ${request.decidedBy}` : TEXT.pendingDecision,
              },
              { label: TEXT.detail.expires, value: request.expiresAt ? formatDateTime(request.expiresAt) : '—' },
              { label: TEXT.detail.reason, value: request.decisionNote ?? request.reason, wide: true },
            ]}
          />
        </div>
      )}
    </Dialog>
  );
}

/** Read-only oversight of temporary tenant elevations across the platform. */
export function AccessGovernanceScreen({ links }: LinksProps) {
  const requests = useAccessRequests();
  const [filter, setFilter] = useState<Filter>('active');
  const [selected, setSelected] = useState<AccessRequestView | null>(null);
  const all = requests.data ?? [];
  const visible = all.filter((request) => FILTER_STATUSES[filter].includes(request.status));

  return (
    <div className="flex flex-col gap-6">
      <PageHeader breadcrumbs={[{ label: SUPPORT_TEXT.title, to: links.support }, { label: TEXT.title }]} title={TEXT.title} description={TEXT.description} />
      <SegmentedControl
        ariaLabel={TEXT.title}
        value={filter}
        onChange={setFilter}
        options={(Object.keys(TEXT.filters) as Filter[]).map((value) => ({
          value,
          label: TEXT.filters[value],
          count: all.filter((request) => FILTER_STATUSES[value].includes(request.status)).length,
        }))}
      />
      <QueryView query={requests}>
        {() =>
          visible.length === 0 ? (
            <EmptyState icon="shield" title={TEXT.emptyTitle(TEXT.filters[filter])} description={TEXT.emptyText} />
          ) : (
            <div key={filter} className="stagger flex flex-col gap-2.5">
              {visible.map((request, index) => (
                <ListRow
                  key={request.id}
                  style={staggerStyle(index)}
                  overline={request.reference}
                  title={request.requesterName}
                  subtitle={request.scope}
                  columns="minmax(0,2fr) minmax(0,0.6fr) minmax(0,1.4fr) auto"
                  meta={[request.institutionShortName]}
                  badges={
                    <AccessStatusBadge
                      status={request.status}
                      label={request.status === 'active' && request.expiresAt ? TEXT.activeUntil(formatTime(request.expiresAt)) : undefined}
                    />
                  }
                  action={
                    <Button variant="secondary" size="sm" onClick={() => setSelected(request)}>
                      {TEXT.view}
                    </Button>
                  }
                />
              ))}
            </div>
          )
        }
      </QueryView>
      <Panel title={TEXT.ruleTitle}>{TEXT.ruleText}</Panel>
      <AccessDetail request={selected} onClose={() => setSelected(null)} links={links} />
    </div>
  );
}
