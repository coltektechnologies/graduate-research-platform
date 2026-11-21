import { roleLabel } from '@/shared/config/roles';
import type { SessionUser, SupportAccessRequest, SupportTicket } from '@/shared/types/platform';
import { accessRequestsTable, createId, institutionsTable, MOCK_NOW, mockMutation, mockQuery, nowIso, recordAudit, staffTable, ticketsTable } from '@/mocks';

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
const PRIORITY_ORDER = { escalated: 0, in_progress: 1, open: 2, waiting: 3, resolved: 4 } as const;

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
    .filter((ticket) => ticket.owner === 'platform' && ticket.status !== 'resolved')
    .sort((a, b) => PRIORITY_ORDER[a.status] - PRIORITY_ORDER[b.status] || b.updatedAt.localeCompare(a.updatedAt))
    .map(toTicketView);

export const getSupportOverview = (): Promise<SupportOverview> =>
  mockQuery(
    () => {
      const queue = platformQueue();
      const requests = accessRequestsTable.list();
      return {
        openTickets: queue.length,
        highPriority: queue.filter((ticket) => ticket.priority === 'high').length,
        pendingAccess: requests.filter((request) => request.status === 'pending').length,
        expiredAccess: requests.filter((request) => request.status === 'expired' && request.endedAt && MOCK_NOW.getTime() - new Date(request.endedAt).getTime() < WEEK_MS).length,
        activeAccess: requests.filter((request) => request.status === 'active').map(toAccessView),
        queue,
      };
    },
    { empty: () => ({ openTickets: 0, highPriority: 0, pendingAccess: 0, expiredAccess: 0, activeAccess: [], queue: [] }) },
  );

export const getTicket = (id: string): Promise<TicketView> => mockQuery(() => toTicketView(ticketsTable.get(id)));

export const listAccessRequests = (): Promise<AccessRequestView[]> =>
  mockQuery(() => accessRequestsTable.list().sort((a, b) => b.requestedAt.localeCompare(a.requestedAt)).map(toAccessView), { empty: () => [] });

/** Support staff who can own technical tickets. */
export const listSupportOwners = (): string[] =>
  staffTable
    .list()
    .filter((staff) => staff.role === 'PLATFORM_SUPPORT' && staff.state === 'active')
    .map((staff) => staff.name);

export const addInvestigationNote = (user: SessionUser, ticketId: string, text: string): Promise<SupportTicket> =>
  mockMutation(() =>
    ticketsTable.update(ticketId, (ticket) => ({
      investigation: [...ticket.investigation, { id: createId('inv'), at: nowIso(), text: `${text} (${user.name})` }],
      status: ticket.status === 'open' ? 'in_progress' : ticket.status,
      updatedAt: nowIso(),
    })),
  );

export const assignTicket = (user: SessionUser, ticketId: string, assignee: string): Promise<SupportTicket> =>
  mockMutation(() => {
    const updated = ticketsTable.update(ticketId, (ticket) => ({
      assignee,
      status: ticket.status === 'open' ? 'in_progress' : ticket.status,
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
