import { roleLabel } from '@/shared/config/roles';
import type { AuditEvent, SessionUser, SupportAccessRequest, SupportTicket } from '@/shared/types/platform';
import { compareTickets } from '@/shared/utils/platform';
import { accessRequestsTable, auditTable, createId, institutionsTable, MOCK_NOW, mockMutation, mockQuery, nowIso, recordAudit, ticketsTable } from '@/mocks';

const MINUTE_MS = 60_000;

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
export const tenantNow = (): Date => MOCK_NOW;

/** Current time, used for live session countdowns. */
export const tenantClock = (): Date => new Date(nowIso());

const institutionIdOf = (user: SessionUser): string => user.institutionId ?? '';

const institutionNameOf = (institutionId: string): string | null => institutionsTable.find(institutionId)?.name ?? null;

const toTicketView = (ticket: SupportTicket): TenantTicketView => ({
  ...ticket,
  access: accessRequestsTable
    .list()
    .filter((request) => request.ticketId === ticket.id)
    .sort((a, b) => b.requestedAt.localeCompare(a.requestedAt)),
});

const toAccessDetail = (request: SupportAccessRequest): AccessRequestDetail => {
  const ticket = ticketsTable.find(request.ticketId);
  return { ...request, ticketReference: ticket?.reference ?? '—', ticketTitle: ticket?.title ?? '—' };
};

const audit = (user: SessionUser, institutionId: string, seed: Pick<AuditEvent, 'action' | 'summary' | 'targetLabel' | 'category'> & Partial<Pick<AuditEvent, 'reason' | 'context'>>) =>
  recordAudit({
    actorName: user.name,
    actorRole: roleLabel(user.role),
    institutionId,
    institutionName: institutionNameOf(institutionId),
    scope: 'tenant',
    ...seed,
  });

const activity = (text: string) => ({ id: createId('act'), at: nowIso(), text });

/** Puts a ticket back to In progress once support access is decided or ended. */
const resumeTicket = (ticketId: string, text: string) =>
  ticketsTable.update(ticketId, (ticket) => ({
    investigation: [...ticket.investigation, activity(text)],
    status: ticket.status === 'awaiting_access' ? 'in_progress' : ticket.status,
    updatedAt: nowIso(),
  }));

/** Tickets raised inside the signed-in admin's institution. */
export const listTenantTickets = (user: SessionUser): Promise<TenantTicketView[]> =>
  mockQuery(
    () =>
      ticketsTable
        .list()
        .filter((ticket) => ticket.institutionId === institutionIdOf(user))
        .sort(compareTickets)
        .map(toTicketView),
    { empty: () => [] },
  );

export const getTenantTicket = (id: string): Promise<TenantTicketView> => mockQuery(() => toTicketView(ticketsTable.get(id)));

export const replyToTicket = (user: SessionUser, ticketId: string, body: string): Promise<SupportTicket> =>
  mockMutation(() =>
    ticketsTable.update(ticketId, (ticket) => ({
      messages: [...ticket.messages, { id: createId('msg'), at: nowIso(), author: user.name, authorRole: roleLabel(user.role), body }],
      status: ticket.status === 'new' || ticket.status === 'assigned' || ticket.status === 'awaiting_institution' ? 'in_progress' : ticket.status,
      updatedAt: nowIso(),
    })),
  );

/** Hands a technical issue to Platform Support with a summary that excludes academic content. */
export const escalateTicket = (user: SessionUser, ticketId: string, summary: string): Promise<SupportTicket> =>
  mockMutation(() => {
    const updated = ticketsTable.update(ticketId, (ticket) => ({
      owner: 'platform',
      status: 'new',
      assignee: null,
      category: ticket.category === 'academic' ? ticket.category : 'technical',
      escalationSummary: summary,
      updatedAt: nowIso(),
      investigation: [...ticket.investigation, activity(`Escalated to Platform Support by ${user.name}`)],
    }));
    audit(user, updated.institutionId, { action: 'Support ticket escalated', summary, targetLabel: updated.reference, category: 'support' });
    return updated;
  });

export const resolveTicket = (user: SessionUser, ticketId: string, note: string): Promise<SupportTicket> =>
  mockMutation(() => {
    const updated = ticketsTable.update(ticketId, () => ({ status: 'resolved', resolutionNote: note, updatedAt: nowIso() }));
    audit(user, updated.institutionId, { action: 'Support ticket resolved', summary: note, targetLabel: updated.reference, category: 'support' });
    return updated;
  });

/** Support access requests for the institution, split by state. */
export const getTenantAccess = (user: SessionUser): Promise<TenantAccessOverview> =>
  mockQuery(
    () => {
      const requests = accessRequestsTable
        .list()
        .filter((request) => request.institutionId === institutionIdOf(user))
        .sort((a, b) => b.requestedAt.localeCompare(a.requestedAt))
        .map(toAccessDetail);
      return {
        pending: requests.filter((request) => request.status === 'pending'),
        active: requests.filter((request) => request.status === 'active'),
        history: requests.filter((request) => request.status !== 'pending' && request.status !== 'active'),
      };
    },
    { empty: () => ({ pending: [], active: [], history: [] }) },
  );

export const getAccessRequest = (id: string): Promise<AccessRequestDetail> => mockQuery(() => toAccessDetail(accessRequestsTable.get(id)));

/** Approves a pending request. The scoped session starts at once and runs for the requested time. */
export const approveAccess = (user: SessionUser, requestId: string, note: string): Promise<SupportAccessRequest> =>
  mockMutation(() => {
    const now = nowIso();
    const updated = accessRequestsTable.update(requestId, (request) => ({
      status: 'active',
      decidedAt: now,
      decidedBy: user.name,
      decisionNote: note || null,
      activatedAt: now,
      expiresAt: new Date(new Date(now).getTime() + request.durationMinutes * MINUTE_MS).toISOString(),
      activity: [...request.activity, activity(`Approved by ${user.name}`), activity('Session activated')],
    }));
    ticketsTable.update(updated.ticketId, (ticket) => ({
      investigation: [...ticket.investigation, activity(`Scoped session ${updated.reference} activated`)],
      status: 'in_progress',
      updatedAt: now,
    }));
    audit(user, updated.institutionId, {
      action: 'Support access approved',
      summary: `${updated.scope} · ${updated.durationMinutes} minutes`,
      targetLabel: updated.reference,
      category: 'support',
      reason: note || null,
    });
    return updated;
  });

export const rejectAccess = (user: SessionUser, requestId: string, note: string): Promise<SupportAccessRequest> =>
  mockMutation(() => {
    const updated = accessRequestsTable.update(requestId, (request) => ({
      status: 'rejected',
      decidedAt: nowIso(),
      decidedBy: user.name,
      decisionNote: note,
      activity: [...request.activity, activity(`Rejected by ${user.name}`)],
    }));
    resumeTicket(updated.ticketId, `Access request ${updated.reference} rejected`);
    audit(user, updated.institutionId, { action: 'Support access rejected', summary: updated.scope, targetLabel: updated.reference, category: 'support', reason: note });
    return updated;
  });

/** Ends an active session before it expires. */
export const revokeAccess = (user: SessionUser, requestId: string, reason: string): Promise<SupportAccessRequest> =>
  mockMutation(() => {
    const now = nowIso();
    const updated = accessRequestsTable.update(requestId, (request) => ({
      status: 'revoked',
      endedAt: now,
      activity: [...request.activity, activity(`Revoked by ${user.name}`)],
    }));
    resumeTicket(updated.ticketId, `Scoped session ${updated.reference} revoked`);
    audit(user, updated.institutionId, { action: 'Support session revoked', summary: updated.scope, targetLabel: updated.reference, category: 'session', reason });
    return updated;
  });

/** Audit events about the signed-in admin's institution, newest first. */
export const listTenantAudit = (user: SessionUser): Promise<AuditEvent[]> =>
  mockQuery(() => auditTable.list().filter((event) => event.institutionId === institutionIdOf(user)), { empty: () => [] });

export const getTenantAuditEvent = (id: string): Promise<AuditEvent> => mockQuery(() => auditTable.get(id));
