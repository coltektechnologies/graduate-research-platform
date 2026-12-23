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
import * as live from '@/features/platform/live/support';
import { USE_MOCKS } from '@/features/platform/live/request';
import { getHealth as getLiveHealth } from '@/features/platform/platform-admin/api/live';

const SEQUENCE_START = 48;

let accessSequence = SEQUENCE_START;

export const subscribeToSupport = USE_MOCKS ? dataChanges.subscribe : live.subscribeToSupportBackend;

/** Reference date for relative labels such as "Today". */
export const supportNow = (): Date => (USE_MOCKS ? MOCK_NOW : new Date());

/** Current time, used for live session countdowns. */
export const supportClock = (): Date => (USE_MOCKS ? new Date(nowIso()) : new Date());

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
export const canAssignTickets = USE_MOCKS;

export const getSupportDashboard = (user: SessionUser): Promise<SupportDashboard> =>
  !USE_MOCKS
    ? liveDashboard()
    : mockQuery(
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

export const listQueue = (): Promise<SupportTicketView[]> =>
  USE_MOCKS ? mockQuery(() => platformTickets().sort(sortQueue).map(toTicketView), { empty: () => [] }) : liveQueue().then(({ views }) => views);

export const getTicket = (id: string): Promise<SupportTicketView> => (USE_MOCKS ? mockQuery(() => toTicketView(ticketsTable.get(id))) : liveTicket(id));

export const takeTicket = (user: SessionUser, ticketId: string): Promise<SupportTicket> =>
  !USE_MOCKS
    ? live.getTicket(ticketId, 'platform')
    : mockMutation(() => {
    const updated = ticketsTable.update(ticketId, (ticket) => ({
      assignee: user.name,
      status: ticket.status === 'new' ? 'assigned' : ticket.status,
      updatedAt: nowIso(),
      investigation: [...ticket.investigation, activity(`Assigned to ${user.name}`)],
    }));
    audit(user, updated.institutionId, { action: 'Support ticket assigned', summary: `Owner: ${user.name}`, targetLabel: updated.reference, category: 'support' });
    return updated;
  });

/** On the backend a note is a reply shared with the institution. */
export const addInvestigationNote = (user: SessionUser, ticketId: string, text: string): Promise<SupportTicket> =>
  !USE_MOCKS
    ? live.withTicket(ticketId, 'platform', (ticket) => live.replyToTicket(ticket, text, 'platform'))
    : mockMutation(() =>
    ticketsTable.update(ticketId, (ticket) => ({
      investigation: [...ticket.investigation, activity(`${text} (${user.name})`)],
      status: ticket.status === 'new' || ticket.status === 'assigned' ? 'in_progress' : ticket.status,
      updatedAt: nowIso(),
    })),
  );

export const resolveTicket = (user: SessionUser, ticketId: string, note: string): Promise<SupportTicket> =>
  !USE_MOCKS
    ? live.withTicket(ticketId, 'platform', (ticket) => live.resolveTicket(ticket, note, 'platform'))
    : mockMutation(() => {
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
  !USE_MOCKS
    ? live.getTicket(ticketId, 'platform')
    : mockMutation(() => {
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
  !USE_MOCKS
    ? live.requestAccess(ticketId, input.reason, input.durationMinutes)
    : mockMutation(() => {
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

export const getAccessRequest = (id: string): Promise<SupportAccessView> => (USE_MOCKS ? mockQuery(() => toAccessView(accessRequestsTable.get(id))) : liveAccess(id));

/** The message an active session grants, read on the backend. Previews have none. */
export const readSessionMessage = (requestId: string): Promise<string | null> => (USE_MOCKS ? Promise.resolve(null) : live.readGrantedMessage(requestId));

/** Withdraws a request that the institution has not decided yet. */
export const withdrawAccess = (user: SessionUser, requestId: string): Promise<SupportAccessRequest> =>
  !USE_MOCKS
    ? live.getAccess(requestId, 'platform')
    : mockMutation(() => {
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
  !USE_MOCKS
    ? live.getAccess(requestId, 'platform')
    : mockMutation(() => {
    const updated = accessRequestsTable.update(requestId, (request) => ({ activity: [...request.activity, activity(text)] }));
    audit(user, updated.institutionId, { action: 'Support session action', summary: text, targetLabel: updated.reference, category: 'session' });
    return updated;
  });

/** Ends an active session before it expires. */
export const endSession = (user: SessionUser, requestId: string, note: string): Promise<SupportAccessRequest> =>
  !USE_MOCKS
    ? live.closeSession(requestId, note, 'platform')
    : mockMutation(() => {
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
  !USE_MOCKS
    ? live.getAccess(requestId, 'platform')
    : mockMutation(() => {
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

/** Platform Support has no audit list on the backend yet, so it is empty when live. */
export const listSupportAudit = (): Promise<AuditEvent[]> =>
  !USE_MOCKS
    ? Promise.resolve([])
    : mockQuery(() => auditTable.list().filter(visibleToSupport).sort((a, b) => b.at.localeCompare(a.at)), { empty: () => [] });

export const getAuditEvent = (id: string): Promise<AuditEvent> => mockQuery(() => auditTable.get(id));
