import { roleLabel } from '@/shared/config/roles';
import type { SessionUser, SupportAccessRequest, SupportTicket } from '@/shared/types/platform';
import { compareTickets, isTicketOpen, isUrgentTicket } from '@/shared/utils/platform';
import { accessRequestsTable, createId, institutionsTable, MOCK_NOW, mockMutation, mockQuery, nowIso, recordAudit, staffTable, ticketsTable } from '@/mocks';
import * as live from '@/features/platform/live/support';
import { USE_MOCKS } from '@/features/platform/live/request';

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

const shortNameOf = (institutionId: string) => institutionsTable.find(institutionId)?.shortName ?? institutionId;

const accessFor = (ticketId: string): SupportAccessRequest | null =>
  accessRequestsTable
    .list()
    .filter((request) => request.ticketId === ticketId)
    .sort((a, b) => b.requestedAt.localeCompare(a.requestedAt))[0] ?? null;

export const toTicketView = (ticket: SupportTicket): TicketView => ({
  ...ticket,
  institutionShortName: shortNameOf(ticket.institutionId),
  access: accessFor(ticket.id),
});

export const toAccessView = (request: SupportAccessRequest): AccessRequestView => ({
  ...request,
  institutionShortName: shortNameOf(request.institutionId),
  ticketReference: ticketsTable.find(request.ticketId)?.reference ?? '—',
});

const platformQueue = () =>
  ticketsTable
    .list()
    .filter((ticket) => ticket.owner === 'platform' && isTicketOpen(ticket))
    .sort(compareTickets)
    .map(toTicketView);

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
  !USE_MOCKS
    ? liveOverview()
    : mockQuery(
    () => {
      const queue = platformQueue();
      const requests = accessRequestsTable.list();
      return {
        openTickets: queue.length,
        highPriority: queue.filter(isUrgentTicket).length,
        pendingAccess: requests.filter((request) => request.status === 'pending').length,
        expiredAccess: requests.filter((request) => request.status === 'expired' && request.endedAt && MOCK_NOW.getTime() - new Date(request.endedAt).getTime() < WEEK_MS).length,
        activeAccess: requests.filter((request) => request.status === 'active').map(toAccessView),
        queue,
      };
    },
    { empty: () => ({ openTickets: 0, highPriority: 0, pendingAccess: 0, expiredAccess: 0, activeAccess: [], queue: [] }) },
  );

export const getTicket = (id: string): Promise<TicketView> =>
  USE_MOCKS
    ? mockQuery(() => toTicketView(ticketsTable.get(id)))
    : Promise.all([live.getTicket(id, 'platform'), live.listAccess('platform')]).then(([ticket, access]) => ({
        ...ticket,
        institutionShortName: live.UNKNOWN_INSTITUTION,
        access: access.find((request) => request.ticketId === id) ?? null,
      }));

export const listAccessRequests = (): Promise<AccessRequestView[]> =>
  !USE_MOCKS
    ? liveViews().then(({ access }) => access)
    : mockQuery(() => accessRequestsTable.list().sort((a, b) => b.requestedAt.localeCompare(a.requestedAt)).map(toAccessView), { empty: () => [] });

/** Support staff who can own technical tickets. */
/** The backend has no ticket assignment, so there are no owners to pick when live. */
export const listSupportOwners = (): string[] =>
  !USE_MOCKS
    ? []
    : staffTable
    .list()
    .filter((staff) => staff.role === 'PLATFORM_SUPPORT' && staff.state === 'active')
    .map((staff) => staff.name);

export const addInvestigationNote = (user: SessionUser, ticketId: string, text: string): Promise<SupportTicket> =>
  !USE_MOCKS
    ? live.withTicket(ticketId, 'platform', (ticket) => live.replyToTicket(ticket, text, 'platform'))
    : mockMutation(() =>
    ticketsTable.update(ticketId, (ticket) => ({
      investigation: [...ticket.investigation, { id: createId('inv'), at: nowIso(), text: `${text} (${user.name})` }],
      status: ticket.status === 'new' || ticket.status === 'assigned' ? 'in_progress' : ticket.status,
      updatedAt: nowIso(),
    })),
  );

export const assignTicket = (user: SessionUser, ticketId: string, assignee: string): Promise<SupportTicket> =>
  mockMutation(() => {
    const updated = ticketsTable.update(ticketId, (ticket) => ({
      assignee,
      status: ticket.status === 'new' ? 'assigned' : ticket.status,
      updatedAt: nowIso(),
      investigation: [...ticket.investigation, { id: createId('inv'), at: nowIso(), text: `Assigned to ${assignee}` }],
    }));
    recordAudit({
      actorName: user.name,
      actorRole: roleLabel(user.role),
      action: 'Support ticket assigned',
      summary: `Owner: ${assignee}`,
      targetLabel: updated.reference,
      institutionId: updated.institutionId,
      institutionName: institutionsTable.find(updated.institutionId)?.name ?? null,
      category: 'support',
      scope: 'platform',
    });
    return updated;
  });
