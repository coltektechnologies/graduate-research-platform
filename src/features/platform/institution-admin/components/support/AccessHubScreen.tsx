import { useState } from 'react';
import { AccessStatusBadge } from '@/shared/components/platform';
import { buttonClasses, EmptyState, ListRow, PageHeader, Panel, QueryView, SegmentedControl, SkeletonList } from '@/shared/components/ui';
import { formatDateTime, formatTime } from '@/shared/utils/format';
import { staggerStyle } from '@/shared/utils/stagger';
import type { AccessRequestDetail, TenantAccessOverview } from '@/features/platform/institution-admin/api/supportApi';
import { ACCESS_HUB_TEXT, SUPPORT_INBOX_TEXT } from '@/features/platform/institution-admin/content/support';
import { useTenantAccess } from '@/features/platform/institution-admin/hooks';
import type { InstitutionAdminLinks, LinksProps } from '@/features/platform/institution-admin/types';

const TEXT = ACCESS_HUB_TEXT;
type Tab = keyof TenantAccessOverview;
const TABS = Object.keys(TEXT.tabs) as Tab[];

const ACTION_LABEL: Record<Tab, string> = { pending: TEXT.review, active: TEXT.monitor, history: TEXT.view };

const targetOf = (tab: Tab, request: AccessRequestDetail, links: InstitutionAdminLinks) =>
  tab === 'active' ? links.supportSession(request.id) : links.supportAccessRequest(request.id);

/** Pending, active and past Platform Support access requests for the institution. */
export function AccessHubScreen({ links }: LinksProps) {
  const access = useTenantAccess();
  const [tab, setTab] = useState<Tab>('pending');

  return (
    <div className="flex flex-col gap-6">
      <PageHeader breadcrumbs={[{ label: SUPPORT_INBOX_TEXT.title, to: links.support }, { label: TEXT.title }]} title={TEXT.title} description={TEXT.description} />
      <Panel tone="info" icon title={TEXT.principleTitle}>
        {TEXT.principleText}
      </Panel>
      <QueryView query={access} loading={<SkeletonList rows={3} />}>
        {(data) => (
          <div className="flex flex-col gap-4">
            <SegmentedControl
              ariaLabel={TEXT.tabsLabel}
              options={TABS.map((value) => ({ value, label: TEXT.tabs[value], count: data[value].length }))}
              value={tab}
              onChange={setTab}
            />
            {data[tab].length === 0 ? (
              <EmptyState icon="shield" title={TEXT.empty[tab].title} description={TEXT.empty[tab].text} />
            ) : (
              <div key={tab} className="stagger flex flex-col gap-2.5">
                {data[tab].map((request, index) => (
                  <ListRow
                    key={request.id}
                    to={targetOf(tab, request, links)}
                    style={staggerStyle(index)}
                    overline={`${request.reference} · ${request.ticketReference}`}
                    title={request.scope}
                    subtitle={TEXT.requestedBy(request.requesterName)}
                    meta={[
                      <div key="when" className="flex flex-col">
                        <span className="type-body-medium text-fg">{TEXT.duration(request.durationMinutes)}</span>
                        <span>{tab === 'active' && request.expiresAt ? TEXT.expires(formatTime(request.expiresAt)) : formatDateTime(request.requestedAt)}</span>
                      </div>,
                    ]}
                    badges={<AccessStatusBadge status={request.status} />}
                    action={<span className={buttonClasses({ variant: tab === 'pending' ? 'primary' : 'secondary', size: 'sm' })}>{ACTION_LABEL[tab]}</span>}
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
