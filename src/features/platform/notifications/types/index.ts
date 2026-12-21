/** Kinds the backend sends today. Add new kinds here as the backend ships them. */
export type NotificationKind = 'support_access.requested' | 'support.ticket_updated';

/** One notification, exactly as GET /api/v1/notifications returns it. */
export interface AppNotification {
  id: string;
  kind: NotificationKind;
  /** Id of the owning support workflow record (ticket or access request). */
  resourceId: string;
  createdAt: string;
  readAt: string | null;
  emailStatus: string | null;
}

/** One page of the notification list. */
export interface NotificationPage {
  items: AppNotification[];
  /** Current optional workflow email setting for the selected institution. */
  optionalEmail: boolean;
  /** Pass as `after` to load the next page. Null on the last page. */
  nextCursor: string | null;
}

export interface NotificationQuery {
  unread?: boolean;
  after?: string;
  /** 1 to 50. The backend default is 20. */
  limit?: number;
}

export type NotificationFilter = 'unread' | 'all';

/** Where a notification opens. Built by the app from its route paths. */
export interface NotificationLinks {
  ticket: (ticketId: string) => string;
  /** Only roles that decide access requests get this link. */
  accessRequest?: (requestId: string) => string;
}
