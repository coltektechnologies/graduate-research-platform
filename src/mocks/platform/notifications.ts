import { createTable } from '../db/table';

/** Mirrors the backend notification item (GET /api/v1/notifications). */
export interface MockNotification {
  id: string;
  kind: 'support_access.requested' | 'support.ticket_updated';
  resourceId: string;
  createdAt: string;
  readAt: string | null;
  emailStatus: string | null;
}

export const notificationsTable = createTable<MockNotification>('Notification', [
  {
    id: 'ntf_0005',
    kind: 'support.ticket_updated',
    resourceId: 'tkt_0226',
    createdAt: '2026-11-10T11:05:00Z',
    readAt: null,
    emailStatus: 'accepted',
  },
  {
    id: 'ntf_0004',
    kind: 'support_access.requested',
    resourceId: 'sar_0048',
    createdAt: '2026-11-10T09:40:00Z',
    readAt: null,
    emailStatus: null,
  },
  {
    id: 'ntf_0003',
    kind: 'support.ticket_updated',
    resourceId: 'tkt_0202',
    createdAt: '2026-11-09T15:12:00Z',
    readAt: null,
    emailStatus: 'accepted',
  },
  {
    id: 'ntf_0002',
    kind: 'support.ticket_updated',
    resourceId: 'tkt_0218',
    createdAt: '2026-11-08T08:30:00Z',
    readAt: '2026-11-08T09:00:00Z',
    emailStatus: null,
  },
  {
    id: 'ntf_0001',
    kind: 'support.ticket_updated',
    resourceId: 'tkt_0215',
    createdAt: '2026-11-05T13:45:00Z',
    readAt: '2026-11-05T14:02:00Z',
    emailStatus: 'accepted',
  },
]);
