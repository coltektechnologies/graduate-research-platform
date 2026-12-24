import type { AuditEvent, SessionUser, SupportAccessRequest, SupportTicket } from '@/shared/types/platform';
import { compareTickets } from '@/shared/utils/platform';
import * as live from '@/features/platform/live/support';

export interface TenantTicketView extends SupportTicket {
  access: SupportAccessRequest[];
}

export interface AccessRequestDetail extends SupportAccessRequest {
  ticketReference: string;
  ticketTitle: string;
}

export interface TenantAccessOverview {
  pending: AccessRequestDetail[];
  active: AccessRequestDetail[];
  history: AccessRequestDetail[];
}

/** Reference date for relative labels such as "Today". */
export const tenantNow = (): Date => (new Date());

/** Current time, used for live session countdowns. */
export const tenantClock = (): Date => (new Date());

// ---------------------------------------------------------------- backend views

const liveTickets = async (): Promise<TenantTicketView[]> => {
  const [tickets, access] = await Promise.all([live.listTickets('institution'), live.listAccess('institution')]);
  return tickets.sort(compareTickets).map((ticket) => ({ ...ticket, access: access.filter((request) => request.ticketId === ticket.id) }));
};

const liveTicket = async (id: string): Promise<TenantTicketView> => {
  const [ticket, access] = await Promise.all([live.getTicket(id, 'institution'), live.listAccess('institution')]);
  return { ...ticket, access: access.filter((request) => request.ticketId === id) };
};

const liveDetail = (request: SupportAccessRequest, tickets: SupportTicket[]): AccessRequestDetail => {
  const ticket = tickets.find((item) => item.id === request.ticketId);
  return { ...request, ticketReference: ticket?.reference ?? '—', ticketTitle: ticket?.title ?? '—' };
};

const liveAccessOverview = async (): Promise<TenantAccessOverview> => {
  const [tickets, access] = await Promise.all([live.listTickets('institution'), live.listAccess('institution')]);
  const details = access.map((request) => liveDetail(request, tickets));
  return {
    pending: details.filter((request) => request.status === 'pending'),
    active: details.filter((request) => request.status === 'active'),
    history: details.filter((request) => request.status !== 'pending' && request.status !== 'active'),
  };
};

const liveAccessDetail = async (id: string): Promise<AccessRequestDetail> => {
  const request = await live.getAccess(id, 'institution');
  const ticket = await live.getTicket(request.ticketId, 'institution').catch(() => null);
  return liveDetail(request, ticket ? [ticket] : []);
};

/** Tickets raised inside the signed-in admin's institution. */
export const listTenantTickets = (_user: SessionUser): Promise<TenantTicketView[]> =>
  liveTickets();

export const getTenantTicket = (id: string): Promise<TenantTicketView> => (liveTicket(id));

export const replyToTicket = (_user: SessionUser, ticketId: string, body: string): Promise<SupportTicket> =>
  live.withTicket(ticketId, 'institution', (ticket) => live.replyToTicket(ticket, body, 'institution'));

/** Hands a technical issue to Platform Support with a summary that excludes academic content. */
export const escalateTicket = (_user: SessionUser, ticketId: string, summary: string): Promise<SupportTicket> =>
  live.withTicket(ticketId, 'institution', (ticket) => live.escalateTicket(ticket, summary));

export const resolveTicket = (_user: SessionUser, ticketId: string, note: string): Promise<SupportTicket> =>
  live.withTicket(ticketId, 'institution', (ticket) => live.resolveTicket(ticket, note, 'institution'));

/** Support access requests for the institution, split by state. */
export const getTenantAccess = (_user: SessionUser): Promise<TenantAccessOverview> =>
  liveAccessOverview();

export const getAccessRequest = (id: string): Promise<AccessRequestDetail> => (liveAccessDetail(id));

/** Approves a pending request. The scoped session starts at once and runs for the requested time. */
export const approveAccess = (_user: SessionUser, requestId: string, _note: string): Promise<SupportAccessRequest> =>
  live.approveAccess(requestId);

export const rejectAccess = (_user: SessionUser, requestId: string, note: string): Promise<SupportAccessRequest> =>
  live.rejectAccess(requestId, note);

/** Ends an active session before it expires. */
export const revokeAccess = (_user: SessionUser, requestId: string, reason: string): Promise<SupportAccessRequest> =>
  live.closeSession(requestId, reason, 'institution');

/** Audit events about the signed-in admin's institution, newest first. */
export const listTenantAudit = (user: SessionUser): Promise<AuditEvent[]> =>
  live.listInstitutionAudit(user.context);

export const getTenantAuditEvent = (id: string): Promise<AuditEvent> => (live.getInstitutionAuditEvent(id, null));
