import { roleLabel } from '@/shared/config/roles';
import type { AuditEvent, SessionUser, SupportAccessRequest, SupportTicket } from '@/shared/types/platform';
import { compareTickets, isTicketOpen, isUrgentTicket } from '@/shared/utils/platform';
import {
  accessRequestsTable,
  auditTable,
  createId,
  dataChanges,
  institutionsTable,
  MOCK_NOW,
  mockMutation,
  mockQuery,
  nowIso,
  recordAudit,
  servicesTable,
  settingsStore,
  ticketsTable,
} from '@/mocks';
import type { AccessRequestInput, SupportAccessView, SupportDashboard, SupportTicketView } from '@/features/platform/platform-support/types';

const SEQUENCE_START = 48;

let accessSequence = SEQUENCE_START;

export const subscribeToSupport = dataChanges.subscribe;

/** Reference date for relative labels such as "Today". */
export const supportNow = (): Date => MOCK_NOW;

/** Current time, used for live session countdowns. */
export const supportClock = (): Date => new Date(nowIso());

/** Longest session the platform allows, in minutes. */
export const maxAccessMinutes = (): number => settingsStore.get().supportElevation.maxDurationHours * 60;

const institutionOf = (institutionId: string) => institutionsTable.find(institutionId);

const toTicketView = (ticket: SupportTicket): SupportTicketView => ({
  ...ticket,
  institutionName: institutionOf(ticket.institutionId)?.name ?? ticket.institutionId,
  institutionShortName: institutionOf(ticket.institutionId)?.shortName ?? ticket.institutionId,
  access: accessRequestsTable
    .list()
    .filter((request) => request.ticketId === ticket.id)
    .sort((a, b) => b.requestedAt.localeCompare(a.requestedAt)),
});

const toAccessView = (request: SupportAccessRequest): SupportAccessView => {
  const ticket = ticketsTable.find(request.ticketId);
  return {
    ...request,
    institutionName: institutionOf(request.institutionId)?.name ?? request.institutionId,
    institutionShortName: institutionOf(request.institutionId)?.shortName ?? request.institutionId,
    ticketReference: ticket?.reference ?? '—',
    ticketTitle: ticket?.title ?? '—',
  };
};

const sortQueue = compareTickets;

/** Technical tickets owned by Platform Support. Institution-owned tickets are never listed. */
const platformTickets = () => ticketsTable.list().filter((ticket) => ticket.owner === 'platform');

const activity = (text: string) => ({ id: createId('act'), at: nowIso(), text });

const audit = (user: SessionUser, institutionId: string, seed: Pick<AuditEvent, 'action' | 'summary' | 'targetLabel' | 'category'> & Partial<Pick<AuditEvent, 'reason'>>) =>
  recordAudit({
    actorName: user.name,
    actorRole: roleLabel(user.role),
    institutionId,
    institutionName: institutionOf(institutionId)?.name ?? null,
    scope: 'platform',
    ...seed,
  });

/** Logs an investigation step and moves the ticket in or out of "Awaiting support access". */
const touchTicket = (ticketId: string, text: string, waitingForAccess: boolean) =>
  ticketsTable.update(ticketId, (ticket) => ({
    investigation: [...ticket.investigation, activity(text)],
    status: waitingForAccess ? 'awaiting_access' : ticket.status === 'awaiting_access' ? 'in_progress' : ticket.status,
    updatedAt: nowIso(),
  }));

export const getSupportDashboard = (user: SessionUser): Promise<SupportDashboard> =>
  mockQuery(
    () => {
      const open = platformTickets().filter(isTicketOpen);
      const mine = open.filter((ticket) => ticket.assignee === user.name);
      const requests = accessRequestsTable.list().filter((request) => request.requesterName === user.name);
      return {
        assignedToMe: mine.length,
        unassigned: open.filter((ticket) => !ticket.assignee).length,
        highPriority: open.filter(isUrgentTicket).length,
        pendingAccess: requests.filter((request) => request.status === 'pending').map(toAccessView),
        activeSessions: requests.filter((request) => request.status === 'active').map(toAccessView),
        myQueue: mine.sort(sortQueue).map(toTicketView),
        degradedServices: servicesTable.list().filter((service) => service.state !== 'operational').length,
      };
    },
    {
      empty: () => ({ assignedToMe: 0, unassigned: 0, highPriority: 0, pendingAccess: [], activeSessions: [], myQueue: [], degradedServices: 0 }),
    },
  );

export const listQueue = (): Promise<SupportTicketView[]> => mockQuery(() => platformTickets().sort(sortQueue).map(toTicketView), { empty: () => [] });

export const getTicket = (id: string): Promise<SupportTicketView> => mockQuery(() => toTicketView(ticketsTable.get(id)));

export const takeTicket = (user: SessionUser, ticketId: string): Promise<SupportTicket> =>
  mockMutation(() => {
    const updated = ticketsTable.update(ticketId, (ticket) => ({
      assignee: user.name,
      status: ticket.status === 'new' ? 'assigned' : ticket.status,
      updatedAt: nowIso(),
      investigation: [...ticket.investigation, activity(`Assigned to ${user.name}`)],
    }));
    audit(user, updated.institutionId, { action: 'Support ticket assigned', summary: `Owner: ${user.name}`, targetLabel: updated.reference, category: 'support' });
    return updated;
  });

export const addInvestigationNote = (user: SessionUser, ticketId: string, text: string): Promise<SupportTicket> =>
  mockMutation(() =>
    ticketsTable.update(ticketId, (ticket) => ({
      investigation: [...ticket.investigation, activity(`${text} (${user.name})`)],
      status: ticket.status === 'new' || ticket.status === 'assigned' ? 'in_progress' : ticket.status,
      updatedAt: nowIso(),
    })),
  );

export const resolveTicket = (user: SessionUser, ticketId: string, note: string): Promise<SupportTicket> =>
  mockMutation(() => {
    const updated = ticketsTable.update(ticketId, (ticket) => ({
      status: 'resolved',
      resolutionNote: note,
      updatedAt: nowIso(),
      investigation: [...ticket.investigation, activity(`Resolved by ${user.name}`)],
    }));
    audit(user, updated.institutionId, { action: 'Support ticket resolved', summary: note, targetLabel: updated.reference, category: 'support' });
    return updated;
  });

/** Closes a resolved ticket. Closed tickets cannot be reopened by support. */
export const closeTicket = (user: SessionUser, ticketId: string): Promise<SupportTicket> =>
  mockMutation(() => {
    const updated = ticketsTable.update(ticketId, (ticket) => ({
      status: 'closed',
      updatedAt: nowIso(),
      investigation: [...ticket.investigation, activity(`Closed by ${user.name}`)],
    }));
    audit(user, updated.institutionId, { action: 'Support ticket closed', summary: updated.title, targetLabel: updated.reference, category: 'support' });
    return updated;
  });

/** Sends a scoped, time-boxed access request to the institution for approval. */
export const requestAccess = (user: SessionUser, ticketId: string, input: AccessRequestInput): Promise<SupportAccessRequest> =>
  mockMutation(() => {
    const ticket = ticketsTable.get(ticketId);
    accessSequence += 1;
    const request: SupportAccessRequest = {
      id: createId('sar'),
      reference: `SAR-2026-${String(accessSequence).padStart(4, '0')}`,
      ticketId,
      institutionId: ticket.institutionId,
      requesterId: user.id,
      requesterName: user.name,
      ...input,
      status: 'pending',
      requestedAt: nowIso(),
      decidedAt: null,
      decidedBy: null,
      decisionNote: null,
      activatedAt: null,
      expiresAt: null,
      endedAt: null,
      activity: [activity('Request submitted for institution approval')],
    };
    accessRequestsTable.insert(request);
    touchTicket(ticketId, `Access request ${request.reference} submitted`, true);
    audit(user, ticket.institutionId, {
      action: 'Support access requested',
      summary: `${input.scope} · ${input.durationMinutes} minutes`,
      targetLabel: request.reference,
      category: 'support',
      reason: input.reason,
    });
    return request;
  });

export const getAccessRequest = (id: string): Promise<SupportAccessView> => mockQuery(() => toAccessView(accessRequestsTable.get(id)));

/** Withdraws a request that the institution has not decided yet. */
export const withdrawAccess = (user: SessionUser, requestId: string): Promise<SupportAccessRequest> =>
  mockMutation(() => {
    const updated = accessRequestsTable.update(requestId, (request) => ({
      status: 'ended',
      endedAt: nowIso(),
      activity: [...request.activity, activity(`Withdrawn by ${user.name}`)],
    }));
    touchTicket(updated.ticketId, `Access request ${updated.reference} withdrawn`, false);
    audit(user, updated.institutionId, { action: 'Support access withdrawn', summary: updated.scope, targetLabel: updated.reference, category: 'support' });
    return updated;
  });

/** Records an action taken inside the scoped session. */
export const logSessionAction = (user: SessionUser, requestId: string, text: string): Promise<SupportAccessRequest> =>
  mockMutation(() => {
    const updated = accessRequestsTable.update(requestId, (request) => ({ activity: [...request.activity, activity(text)] }));
    audit(user, updated.institutionId, { action: 'Support session action', summary: text, targetLabel: updated.reference, category: 'session' });
    return updated;
  });

/** Ends an active session before it expires. */
export const endSession = (user: SessionUser, requestId: string, note: string): Promise<SupportAccessRequest> =>
  mockMutation(() => {
    const updated = accessRequestsTable.update(requestId, (request) => ({
      status: 'ended',
      endedAt: nowIso(),
      activity: [...request.activity, activity(`Ended early by ${user.name}`)],
    }));
    touchTicket(updated.ticketId, `Scoped session ${updated.reference} ended early`, false);
    audit(user, updated.institutionId, { action: 'Support session ended early', summary: note || updated.scope, targetLabel: updated.reference, category: 'session' });
    return updated;
  });

/** Marks a session expired when its time runs out. */
export const expireSession = (requestId: string): Promise<SupportAccessRequest> =>
  mockMutation(() => {
    const current = accessRequestsTable.get(requestId);
    if (current.status !== 'active') return current;
    const updated = accessRequestsTable.update(requestId, (request) => ({
      status: 'expired',
      endedAt: nowIso(),
      activity: [...request.activity, activity('Session expired')],
    }));
    touchTicket(updated.ticketId, `Scoped session ${updated.reference} expired`, false);
    return updated;
  });

/** Events Platform Support can see: support, session and incident activity. */
const visibleToSupport = (event: AuditEvent) => event.category === 'support' || event.category === 'session' || event.category === 'incident';

export const listSupportAudit = (): Promise<AuditEvent[]> =>
  mockQuery(() => auditTable.list().filter(visibleToSupport).sort((a, b) => b.at.localeCompare(a.at)), { empty: () => [] });

export const getAuditEvent = (id: string): Promise<AuditEvent> => mockQuery(() => auditTable.get(id));
