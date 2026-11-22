import { useState } from 'react';
import { Link } from 'react-router-dom';
import { buttonClasses, EmptyState, ListRow, PageHeader, Panel, QueryView, SegmentedControl, StatusBadge } from '@/shared/components/ui';
import type { ChangeRequestStatus } from '@/shared/types/platform';
import { staggerStyle } from '@/shared/utils/stagger';
import { PROFILE_CHANGES_TEXT, USERS_TEXT } from '@/features/platform/institution-admin/content/users';
import { useProfileChanges } from '@/features/platform/institution-admin/hooks';
import type { LinksProps } from '@/features/platform/institution-admin/types';

const TEXT = PROFILE_CHANGES_TEXT;
const STATUS_TONES = { pending: 'warning', approved: 'success', rejected: 'danger' } as const;

/** Queue of official-field change requests. */
export function ProfileChangesScreen({ links }: LinksProps) {
  const requests = useProfileChanges();
  const [filter, setFilter] = useState<ChangeRequestStatus>('pending');
  const all = requests.data ?? [];
  const visible = all.filter((request) => request.status === filter);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader breadcrumbs={[{ label: USERS_TEXT.title, to: links.users }, { label: TEXT.title }]} title={TEXT.title} description={TEXT.description} />
      <SegmentedControl
        ariaLabel={TEXT.title}
        value={filter}
        onChange={setFilter}
        options={(Object.keys(TEXT.filters) as ChangeRequestStatus[]).map((value) => ({
          value,
          label: TEXT.filters[value],
          count: all.filter((request) => request.status === value).length,
        }))}
      />
      <QueryView query={requests}>
        {() =>
          visible.length === 0 ? (
            <EmptyState icon="clipboardCheck" title={TEXT.emptyTitle(TEXT.filters[filter])} description={TEXT.emptyText} />
          ) : (
            <div key={filter} className="stagger flex flex-col gap-2.5">
              {visible.map((request, index) => (
                <ListRow
                  key={request.id}
                  style={staggerStyle(index)}
                  overline={request.reference}
                  title={request.userName}
                  subtitle={request.userRole}
                  columns="minmax(0,1.4fr) minmax(0,2fr) minmax(0,0.8fr) auto"
                  meta={[
                    <div key="change" className="flex flex-col">
                      <span>{request.fieldLabel}</span>
                      <span className="type-body-medium text-fg">
                        {request.currentValue} → {request.requestedValue}
                      </span>
                    </div>,
                  ]}
                  badges={<StatusBadge tone={STATUS_TONES[request.status]}>{TEXT.filters[request.status]}</StatusBadge>}
                  action={
                    <Link to={links.profileChange(request.id)} className={buttonClasses({ variant: 'secondary', size: 'sm' })}>
                      {request.status === 'pending' ? TEXT.review : TEXT.view}
                    </Link>
                  }
                />
              ))}
            </div>
          )
        }
      </QueryView>
      <Panel size="sm">{TEXT.note}</Panel>
    </div>
  );
}
