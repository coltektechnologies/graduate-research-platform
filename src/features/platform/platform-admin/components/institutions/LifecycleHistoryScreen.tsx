import { EmptyState, ListRow, PageHeader, Panel, QueryView, StatusBadge } from '@/shared/components/ui';
import { formatDate, joinMeta } from '@/shared/utils/format';
import { staggerStyle } from '@/shared/utils/stagger';
import { COMMON_TEXT } from '@/features/platform/platform-admin/content/common';
import { HISTORY_TEXT } from '@/features/platform/platform-admin/content/institutions';
import { useInstitution } from '@/features/platform/platform-admin/hooks';
import type { LinksProps } from '@/features/platform/platform-admin/types';
import { DetailSkeleton } from '../common/DetailSkeleton';

const TEXT = HISTORY_TEXT;

export interface LifecycleHistoryScreenProps extends LinksProps {
  institutionId: string;
}

/** Append-only list of lifecycle events for a tenant. */
export function LifecycleHistoryScreen({ institutionId, links }: LifecycleHistoryScreenProps) {
  const institution = useInstitution(institutionId);

  return (
    <QueryView query={institution} loading={<DetailSkeleton />}>
      {(item) => (
        <div className="flex flex-col gap-5">
          <PageHeader
            breadcrumbs={[
              { label: COMMON_TEXT.institutions, to: links.institutions },
              { label: item.shortName, to: links.institution(item.id) },
              { label: TEXT.title },
            ]}
            title={TEXT.title}
            description={TEXT.description}
          />
          {item.history.length === 0 ? (
            <EmptyState icon="history" title={TEXT.empty} />
          ) : (
            <ol className="stagger flex flex-col gap-2.5">
              {item.history.map((event, index) => (
                <li key={event.id} style={staggerStyle(index)}>
                  <ListRow
                    overline={formatDate(event.at)}
                    title={event.title}
                    columns="minmax(0,1.4fr) minmax(0,1.4fr) auto"
                    meta={[
                      <div key="actor" className="flex flex-col">
                        <span className="text-fg">{joinMeta(event.actorRole, event.actor)}</span>
                        <span>{event.note}</span>
                      </div>,
                    ]}
                    badges={
                      <StatusBadge tone="neutral" size="sm">
                        {COMMON_TEXT.immutable}
                      </StatusBadge>
                    }
                  />
                </li>
              ))}
            </ol>
          )}
          <Panel size="sm">{TEXT.note}</Panel>
        </div>
      )}
    </QueryView>
  );
}
