import type { SessionUser, SupportAccessRequest, SupportTicket } from '@/shared/types/platform';
import { compareTickets, isTicketOpen, isUrgentTicket } from '@/shared/utils/platform';
import * as live from '@/features/platform/live/support';

export interface TicketView extends SupportTicket {
  institutionShortName: string;
  /** Latest access request linked to this ticket, if any. */
  access: SupportAccessRequest | null;
}

export interface AccessRequestView extends SupportAccessRequest {
  institutionShortName: string;
  ticketReference: string;
}

export interface SupportOverview {
  openTickets: number;
  highPriority: number;
  pendingAccess: number;
  expiredAccess: number;
  activeAccess: AccessRequestView[];
  queue: TicketView[];
}

const WEEK_MS = 7 * 86_400_000;

const liveViews = async () => {
  const [tickets, access] = await Promise.all([live.listTickets('platform'), live.listAccess('platform')]);
  const latest = (ticketId: string) => access.find((request) => request.ticketId === ticketId) ?? null;
  const reference = (ticketId: string) => tickets.find((ticket) => ticket.id === ticketId)?.reference ?? '—';
  return {
    tickets: tickets.map<TicketView>((ticket) => ({ ...ticket, institutionShortName: live.UNKNOWN_INSTITUTION, access: latest(ticket.id) })),
    access: access.map<AccessRequestView>((request) => ({ ...request, institutionShortName: live.UNKNOWN_INSTITUTION, ticketReference: reference(request.ticketId) })),
  };
};

const liveOverview = async (): Promise<SupportOverview> => {
  const { tickets, access } = await liveViews();
  const queue = tickets.filter(isTicketOpen).sort(compareTickets);
  const weekAgo = Date.now() - WEEK_MS;
  return {
    openTickets: queue.length,
    highPriority: queue.filter(isUrgentTicket).length,
    pendingAccess: access.filter((request) => request.status === 'pending').length,
    expiredAccess: access.filter((request) => request.status === 'expired' && request.endedAt && new Date(request.endedAt).getTime() > weekAgo).length,
    activeAccess: access.filter((request) => request.status === 'active'),
    queue,
  };
};

export const getSupportOverview = (): Promise<SupportOverview> =>
  liveOverview();

export const getTicket = (id: string): Promise<TicketView> =>
  Promise.all([live.getTicket(id, 'platform'), live.listAccess('platform')]).then(([ticket, access]) => ({
        ...ticket,
        institutionShortName: live.UNKNOWN_INSTITUTION,
        access: access.find((request) => request.ticketId === id) ?? null,
      }));

export const listAccessRequests = (): Promise<AccessRequestView[]> =>
  liveViews().then(({ access }) => access);

/** The backend has no ticket assignment, so there are no owners to pick when live. */
export const listSupportOwners = (): string[] =>
  [];

export const addInvestigationNote = (_user: SessionUser, ticketId: string, text: string): Promise<SupportTicket> =>
  live.withTicket(ticketId, 'platform', (ticket) => live.replyToTicket(ticket, text, 'platform'));

/** The backend has no ticket assignment (listSupportOwners is empty), so this is not offered. */
export const assignTicket = (_user: SessionUser, _ticketId: string, _assignee: string): Promise<SupportTicket> =>
  Promise.reject(new Error('Ticket assignment is not available from the backend yet.'));
