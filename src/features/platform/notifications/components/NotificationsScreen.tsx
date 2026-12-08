import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '@/shared/components/icons';
import { Button, buttonClasses, EmptyState, ListRow, PageHeader, QueryView, SegmentedControl, SkeletonList, StatusBadge } from '@/shared/components/ui';
import { formatRelativeDay } from '@/shared/utils/format';
import { staggerStyle } from '@/shared/utils/stagger';
import { markNotificationRead, markNotificationsRead, notificationsNow } from '@/features/platform/notifications/api/notificationsApi';
import { NOTIFICATION_KIND_TEXT, NOTIFICATIONS_TEXT } from '@/features/platform/notifications/content';
import { useNotifications } from '@/features/platform/notifications/hooks';
import type { AppNotification, NotificationFilter, NotificationLinks } from '@/features/platform/notifications/types';

const TEXT = NOTIFICATIONS_TEXT;
const FILTERS = Object.keys(TEXT.filters) as NotificationFilter[];

const linkFor = (notification: AppNotification, links: NotificationLinks): string | undefined => {
  if (notification.kind === 'support.ticket_updated') return links.ticket(notification.resourceId);
  return links.accessRequest?.(notification.resourceId);
};

export interface NotificationsScreenProps {
  links: NotificationLinks;
}

/** The signed-in user's notifications, with read state. */
export function NotificationsScreen({ links }: NotificationsScreenProps) {
  const [filter, setFilter] = useState<NotificationFilter>('unread');
  const notifications = useNotifications(filter);
  const [pending, setPending] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  const run = async (key: string, action: () => Promise<void>) => {
    setPending(key);
    setFailed(false);
    try {
      await action();
    } catch {
      setFailed(true);
    } finally {
      setPending(null);
    }
  };

  const unreadIds = (notifications.data?.items ?? []).filter((item) => item.readAt === null).map((item) => item.id);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={TEXT.title}
        description={TEXT.description}
        actions={
          unreadIds.length > 0 ? (
            <Button size="sm" variant="secondary" loading={pending === 'all'} onClick={() => run('all', () => markNotificationsRead(unreadIds))}>
              <Icon name="mailCheck" size="sm" />
              {TEXT.markAllRead}
            </Button>
          ) : undefined
        }
      />

      <SegmentedControl ariaLabel={TEXT.filterLabel} options={FILTERS.map((value) => ({ value, label: TEXT.filters[value] }))} value={filter} onChange={setFilter} />

      {failed && (
        <p role="alert" className="text-sm text-danger">
          {TEXT.failed}
        </p>
      )}

      <QueryView
        query={notifications}
        loading={<SkeletonList rows={4} />}
        isEmpty={(page) => page.items.length === 0}
        empty={
          filter === 'unread' ? (
            <EmptyState icon="inbox" title={TEXT.emptyUnreadTitle} description={TEXT.emptyUnreadText} />
          ) : (
            <EmptyState icon="inbox" title={TEXT.emptyTitle} description={TEXT.emptyText} />
          )
        }
      >
        {(page) => (
          <div key={filter} className="stagger flex flex-col gap-2.5">
            {page.items.map((notification, index) => {
              const text = NOTIFICATION_KIND_TEXT[notification.kind];
              const to = linkFor(notification, links);
              const unread = notification.readAt === null;
              return (
                <ListRow
                  key={notification.id}
                  style={staggerStyle(index)}
                  overline={formatRelativeDay(notification.createdAt, notificationsNow(), TEXT.yesterday)}
                  title={text.title}
                  subtitle={text.subtitle}
                  meta={notification.emailStatus ? [<span key="email">{TEXT.emailed}</span>] : undefined}
                  badges={unread ? <StatusBadge tone="info" dot>{TEXT.unread}</StatusBadge> : undefined}
                  action={
                    <div className="flex items-center gap-2">
                      {unread && (
                        <Button
                          size="sm"
                          variant="subtle"
                          loading={pending === notification.id}
                          onClick={() => run(notification.id, () => markNotificationRead(notification.id))}
                        >
                          {TEXT.markRead}
                        </Button>
                      )}
                      {to && (
                        <Link
                          to={to}
                          className={buttonClasses({ variant: 'secondary', size: 'sm' })}
                          onClick={() => {
                            if (unread) void markNotificationRead(notification.id).catch(() => undefined);
                          }}
                        >
                          {TEXT.open}
                        </Link>
                      )}
                    </div>
                  }
                />
              );
            })}
          </div>
        )}
      </QueryView>
    </div>
  );
}
