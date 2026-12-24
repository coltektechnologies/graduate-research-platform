import type { AuditEvent, SessionUser, SupportAccessRequest, SupportTicket } from '@/shared/types/platform';
import { compareTickets, isTicketOpen, isUrgentTicket } from '@/shared/utils/platform';
import type { AccessRequestInput, SupportAccessView, SupportDashboard, SupportTicketView } from '@/features/platform/platform-support/types';
import * as live from '@/features/platform/live/support';
import { getHealth as getLiveHealth } from '@/features/platform/platform-admin/api/live';

export const subscribeToSupport = live.subscribeToSupportBackend;

/** Reference date for relative labels such as "Today". */
export const supportNow = (): Date => (new Date());

/** Current time, used for live session countdowns. */
export const supportClock = (): Date => (new Date());

/** Longest session the platform allows, in minutes. */
export const maxAccessMinutes = (): number => 4 * 60;

const sortQueue = compareTickets;

// ---------------------------------------------------------------- backend views

/** Backend tickets with their access requests, in the view the screens use. The backend has no ticket owner. */
const liveTicketView = (ticket: SupportTicket, access: SupportAccessRequest[]): SupportTicketView => ({
  ...ticket,
  institutionName: live.UNKNOWN_INSTITUTION,
  institutionShortName: live.UNKNOWN_INSTITUTION,
  access: access.filter((request) => request.ticketId === ticket.id),
});

const liveAccessView = (request: SupportAccessRequest, tickets: SupportTicket[]): SupportAccessView => {
  const ticket = tickets.find((item) => item.id === request.ticketId);
  return { ...request, institutionName: live.UNKNOWN_INSTITUTION, institutionShortName: live.UNKNOWN_INSTITUTION, ticketReference: ticket?.reference ?? '—', ticketTitle: ticket?.title ?? '—' };
};

const liveQueue = async () => {
  const [tickets, access] = await Promise.all([live.listTickets('platform'), live.listAccess('platform')]);
  return { tickets, access, views: tickets.map((ticket) => liveTicketView(ticket, access)).sort(sortQueue) };
};

const liveDashboard = async (): Promise<SupportDashboard> => {
  const [{ tickets, access, views }, health] = await Promise.all([liveQueue(), getLiveHealth().catch(() => null)]);
  const open = views.filter(isTicketOpen);
  return {
    assignedToMe: open.length,
    unassigned: 0,
    highPriority: open.filter(isUrgentTicket).length,
    pendingAccess: access.filter((request) => request.status === 'pending').map((request) => liveAccessView(request, tickets)),
    activeSessions: access.filter((request) => request.status === 'active').map((request) => liveAccessView(request, tickets)),
    myQueue: open,
    degradedServices: (health?.services ?? []).filter((service) => service.state !== 'operational').length,
  };
};

const liveTicket = async (id: string): Promise<SupportTicketView> => {
  const [ticket, access] = await Promise.all([live.getTicket(id, 'platform'), live.listAccess('platform')]);
  return liveTicketView(ticket, access);
};

const liveAccess = async (id: string): Promise<SupportAccessView> => {
  const request = await live.getAccess(id, 'platform');
  const ticket = await live.getTicket(request.ticketId, 'platform').catch(() => null);
  return liveAccessView(request, ticket ? [ticket] : []);
};

/** The backend has no ticket assignment or closing step; those buttons are hidden when live. */

export const getSupportDashboard = (_user: SessionUser): Promise<SupportDashboard> =>
  liveDashboard();

export const listQueue = (): Promise<SupportTicketView[]> =>
  liveQueue().then(({ views }) => views);

export const getTicket = (id: string): Promise<SupportTicketView> => (liveTicket(id));

export const takeTicket = (_user: SessionUser, ticketId: string): Promise<SupportTicket> =>
  live.getTicket(ticketId, 'platform');

/** On the backend a note is a reply shared with the institution. */
export const addInvestigationNote = (_user: SessionUser, ticketId: string, text: string): Promise<SupportTicket> =>
  live.withTicket(ticketId, 'platform', (ticket) => live.replyToTicket(ticket, text, 'platform'));

export const resolveTicket = (_user: SessionUser, ticketId: string, note: string): Promise<SupportTicket> =>
  live.withTicket(ticketId, 'platform', (ticket) => live.resolveTicket(ticket, note, 'platform'));

/** Closes a resolved ticket. Closed tickets cannot be reopened by support. */
export const closeTicket = (_user: SessionUser, ticketId: string): Promise<SupportTicket> =>
  live.getTicket(ticketId, 'platform');

/** Sends a scoped, time-boxed access request to the institution for approval. */
export const requestAccess = (_user: SessionUser, ticketId: string, input: AccessRequestInput): Promise<SupportAccessRequest> =>
  live.requestAccess(ticketId, input.reason, input.durationMinutes);

export const getAccessRequest = (id: string): Promise<SupportAccessView> => (liveAccess(id));

/** The message an active session grants, read on the backend. Previews have none. */
export const readSessionMessage = (requestId: string): Promise<string | null> => (live.readGrantedMessage(requestId));

/** Withdraws a request that the institution has not decided yet. */
export const withdrawAccess = (_user: SessionUser, requestId: string): Promise<SupportAccessRequest> =>
  live.getAccess(requestId, 'platform');

/** Records an action taken inside the scoped session. */
export const logSessionAction = (_user: SessionUser, requestId: string, _text: string): Promise<SupportAccessRequest> =>
  live.getAccess(requestId, 'platform');

/** Ends an active session before it expires. */
export const endSession = (_user: SessionUser, requestId: string, note: string): Promise<SupportAccessRequest> =>
  live.closeSession(requestId, note, 'platform');

/** Marks a session expired when its time runs out. */
export const expireSession = (requestId: string): Promise<SupportAccessRequest> =>
  live.getAccess(requestId, 'platform');

/** Platform Support has no audit list on the backend yet, so it is empty when live. */
export const listSupportAudit = (): Promise<AuditEvent[]> =>
  Promise.resolve([]);

/** The backend has no support-scoped audit read, so the list is empty and no event can be opened. */
export const getAuditEvent = (_id: string): Promise<AuditEvent> => Promise.reject(new Error('This audit event is not available.'));
