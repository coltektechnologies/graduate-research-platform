import { ENDPOINTS, resolveInstitutionId } from '@/shared/api';
import type {
  ActivityEntry,
  AuditEvent,
  SupportAccessRequest,
  SupportTicket,
  TicketArea,
  TicketCategory,
  TicketMessage,
  TicketStatus,
} from '@/shared/types/platform';
import { TICKET_AREA_LABELS } from '@/shared/components/platform/content';
import { backendChanges, call, humanise, oneLine, optional } from '@/features/platform/live/request';

/*
 * Support tickets and temporary support access on the Gale backend,
 * shared by Platform Admin, Platform Support, Institution Admin and Help.
 * Backend records are converted to the ticket and access shapes the screens use.
 */

const API = ENDPOINTS.platform.support;

/** Tickets do not name their institution on the backend, so screens show this label instead. */
export const UNKNOWN_INSTITUTION = 'Institution';

export const subscribeToSupportBackend = backendChanges.subscribe;

/** Which side is calling: the requester, the institution inbox or the platform queue. */
export type SupportView = 'mine' | 'institution' | 'platform';

/** Platform staff omit the institution header; everyone else sends their current institution. */
const institutionFor = async (view: SupportView): Promise<string | undefined> =>
  view === 'platform' ? undefined : ((await resolveInstitutionId()) ?? undefined);

async function write<T>(path: string, body: unknown, view: SupportView, expectedVersion?: number): Promise<T> {
  const result = await call<T>(path, { method: 'POST', body, idempotent: true, institutionId: await institutionFor(view) }, expectedVersion);
  backendChanges.notify();
  return result;
}

/** Reads every page of a list that pages with `after` and `nextCursor`. */
async function readAfter<T>(path: string, query: Record<string, string | undefined>, view: SupportView, limit = 50): Promise<T[]> {
  const institutionId = await institutionFor(view);
  const items: T[] = [];
  let after: string | undefined;
  for (let page = 0; page < 20; page += 1) {
    const result = await call<{ items: T[]; nextCursor: string | null }>(path, { query: { ...query, limit, after }, institutionId });
    items.push(...result.items);
    if (!result.nextCursor) break;
    after = result.nextCursor;
  }
  return items;
}

/** Short reference shown to people, from the backend's long identifier. */
const shortRef = (prefix: string, id: string) => `${prefix}-${id.replace(/-/g, '').slice(-6).toUpperCase()}`;

// ---------------------------------------------------------------- tickets

type BackendState = 'open' | 'in_progress' | 'waiting_on_user' | 'escalated' | 'resolved' | 'reopened';
type BackendCategory = 'academic_process' | 'institution_administration' | 'technical';

interface BackendTicket {
  id: string;
  reference: string;
  revision: number;
  state: BackendState;
  subject: string | null;
  category: BackendCategory;
  area: string | null;
  urgency: 'normal' | 'urgent';
  createdAt: string;
  queue: 'institution' | 'platform';
}

interface HistoryItem {
  id: string;
  actorKind: 'requester' | 'institution' | 'platform';
  action: 'created' | 'message' | 'escalate' | 'resolve' | 'reopen';
  body: string | null;
  visibility: 'institution' | 'shared';
  occurredAt: string;
}

interface TicketDetail {
  kind: 'ticket';
  ticket: BackendTicket;
  history: HistoryItem[];
}

const STATUS: Record<BackendState, TicketStatus> = {
  open: 'new',
  in_progress: 'in_progress',
  waiting_on_user: 'awaiting_institution',
  escalated: 'new',
  resolved: 'resolved',
  reopened: 'in_progress',
};

const CATEGORY_FROM: Record<BackendCategory, TicketCategory> = {
  academic_process: 'academic',
  institution_administration: 'account',
  technical: 'technical',
};

const CATEGORY_TO: Record<TicketCategory, BackendCategory> = {
  academic: 'academic_process',
  official_record: 'institution_administration',
  account: 'institution_administration',
  technical: 'technical',
};

const AUTHOR = { requester: 'Requester', institution: 'Institution support', platform: 'Platform Support' } as const;
const AUTHOR_ROLE = { requester: 'Gale user', institution: 'Institution', platform: 'COLTEK' } as const;
const ACTION_TEXT = { escalate: 'Escalated to Platform Support', resolve: 'Resolved', reopen: 'Reopened' } as const;
const RESTRICTED = 'Institution-only message';

const toArea = (value: string | null): TicketArea => (value && value in TICKET_AREA_LABELS ? (value as TicketArea) : 'other');

/** Message ids each ticket keeps private to the institution (or all its messages), used to scope access requests. */
const restrictedMessages = new Map<string, string[]>();

export const toTicket = (record: BackendTicket, history: HistoryItem[] = [], institutionId = ''): SupportTicket => {
  const latest = (action: HistoryItem['action']) => [...history].reverse().find((item) => item.action === action);
  const posts = history.filter((item) => item.action === 'created' || item.action === 'message');
  const restricted = posts.filter((item) => item.visibility === 'institution');
  if (history.length) restrictedMessages.set(record.id, (restricted.length ? restricted : posts).map((item) => item.id));
  const messages: TicketMessage[] = history
    .filter((item) => item.action === 'created' || item.action === 'message')
    .map((item) => ({ id: item.id, at: item.occurredAt, author: AUTHOR[item.actorKind], authorRole: AUTHOR_ROLE[item.actorKind], body: item.body ?? RESTRICTED }));
  const investigation: ActivityEntry[] = history
    .filter((item) => item.action !== 'created' && item.action !== 'message')
    .map((item) => ({ id: item.id, at: item.occurredAt, text: `${ACTION_TEXT[item.action as keyof typeof ACTION_TEXT]} · ${AUTHOR[item.actorKind]}` }));
  const area = toArea(record.area);
  return {
    id: record.id,
    reference: shortRef('GL-SUP', record.reference),
    institutionId,
    title: record.subject ?? 'Support request',
    summary: messages[0]?.body ?? '',
    category: CATEGORY_FROM[record.category],
    priority: record.urgency === 'urgent' ? 'high' : 'normal',
    status: STATUS[record.state],
    owner: record.queue,
    assignee: null,
    reportedBy: AUTHOR.requester,
    reportedByRole: AUTHOR_ROLE.requester,
    area,
    module: record.area && area === 'other' ? humanise(record.area) : TICKET_AREA_LABELS[area],
    caseRef: null,
    createdAt: record.createdAt,
    updatedAt: history.at(-1)?.occurredAt ?? record.createdAt,
    messages,
    investigation,
    escalationSummary: latest('escalate')?.body ?? null,
    resolutionNote: latest('resolve')?.body ?? null,
    version: record.revision,
  };
};

export const listTickets = async (view: SupportView): Promise<SupportTicket[]> => {
  const institutionId = (await institutionFor(view)) ?? '';
  const records = await readAfter<BackendTicket>(API.tickets, { view }, view);
  return records.map((record) => toTicket(record, [], institutionId)).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
};

export const getTicket = async (id: string, view: SupportView): Promise<SupportTicket> => {
  const institutionId = await institutionFor(view);
  const detail = await call<TicketDetail>(API.ticket(id), { query: { limit: 100 }, institutionId });
  return toTicket(detail.ticket, detail.history, institutionId ?? '');
};

export interface NewTicket {
  category: TicketCategory;
  area: TicketArea;
  title: string;
  description: string;
  urgent?: boolean;
}

export const createTicket = async (input: NewTicket, view: SupportView = 'mine'): Promise<SupportTicket> => {
  const created = await write<{ id: string }>(
    API.tickets,
    {
      category: CATEGORY_TO[input.category],
      area: input.area,
      urgency: input.urgent ? 'urgent' : 'normal',
      subject: oneLine(input.title, 160),
      description: input.description.trim().slice(0, 6000),
    },
    view,
  );
  return getTicket(created.id, view);
};

/** Replies stay inside the institution unless the ticket is with Platform Support. */
export const replyToTicket = async (ticket: SupportTicket, body: string, view: SupportView): Promise<SupportTicket> => {
  const audience = view !== 'platform' && ticket.owner === 'institution' ? 'institution' : 'shared';
  await write(API.ticketAction(ticket.id, 'messages'), { expectedRevision: ticket.version, body: body.trim(), audience }, view, ticket.version);
  return getTicket(ticket.id, view);
};

export const escalateTicket = async (ticket: SupportTicket, summary: string): Promise<SupportTicket> => {
  await write(API.ticketAction(ticket.id, 'escalate'), { expectedRevision: ticket.version, technicalSummary: summary.trim() }, 'institution', ticket.version);
  return getTicket(ticket.id, 'institution');
};

export const resolveTicket = async (ticket: SupportTicket, notes: string, view: SupportView): Promise<SupportTicket> => {
  await write(API.ticketAction(ticket.id, 'resolve'), { expectedRevision: ticket.version, notes: notes.trim() }, view, ticket.version);
  return getTicket(ticket.id, view);
};

/** Reads the latest revision before a write that the screen does not version. */
export const withTicket = async <T>(id: string, view: SupportView, action: (ticket: SupportTicket) => Promise<T>): Promise<T> =>
  action(await getTicket(id, view));

// ---------------------------------------------------------------- temporary access

type AccessState = SupportAccessRequest['status'];

interface BackendAccess {
  id: string;
  institutionId: string;
  ticketId: string;
  beneficiaryName: string | null;
  scope: { type: 'ticket_message'; resourceId: string; action: 'read' };
  purpose: string;
  durationMinutes: number;
  createdAt: string;
  sessionId: string | null;
  approvedAt: string | null;
  expiresAt: string | null;
  state: AccessState;
  revision: number;
}

interface ActivityItem {
  id: string;
  action: 'requested' | 'approved' | 'rejected' | 'revoked' | 'ended' | 'read';
  occurredAt: string;
}

export const ACCESS_SCOPE = 'Read one institution-only ticket message';
const ACCESS_MODULE = 'Support ticket';
const ACTIVITY_TEXT = {
  requested: 'Request submitted for institution approval',
  approved: 'Approved; session started',
  rejected: 'Rejected',
  revoked: 'Revoked by the institution',
  ended: 'Ended by Platform Support',
  read: 'Message read',
} as const;

/** Backend records by id, kept so actions can send the exact revision, scope and session. */
const accessRecords = new Map<string, BackendAccess>();

const ENDED_STATES: AccessState[] = ['expired', 'rejected', 'revoked', 'ended'];

const toAccess = (record: BackendAccess, activity: ActivityItem[] = []): SupportAccessRequest => {
  accessRecords.set(record.id, record);
  const endedAt = ENDED_STATES.includes(record.state) ? (activity.at(-1)?.occurredAt ?? record.expiresAt) : null;
  return {
    id: record.id,
    reference: shortRef('SAR', record.id),
    ticketId: record.ticketId,
    institutionId: record.institutionId,
    requesterId: '',
    requesterName: record.beneficiaryName ?? 'Platform Support',
    module: ACCESS_MODULE,
    caseRef: '',
    scope: ACCESS_SCOPE,
    reason: record.purpose,
    durationMinutes: record.durationMinutes,
    status: record.state,
    requestedAt: record.createdAt,
    decidedAt: record.approvedAt,
    decidedBy: null,
    decisionNote: null,
    activatedAt: record.approvedAt,
    expiresAt: record.expiresAt,
    endedAt,
    activity: activity.length
      ? activity.map((item) => ({ id: item.id, at: item.occurredAt, text: ACTIVITY_TEXT[item.action] }))
      : [{ id: `${record.id}-requested`, at: record.createdAt, text: ACTIVITY_TEXT.requested }],
  };
};

/** Every access request the caller can see: pending, active and history. */
export const listAccess = async (view: SupportView): Promise<SupportAccessRequest[]> => {
  const lists = await Promise.all(
    (['pending', 'active', 'history'] as const).map((state) => readAfter<BackendAccess>(API.accessRequests, { view: state }, view)),
  );
  return lists
    .flat()
    .map((record) => toAccess(record))
    .sort((a, b) => b.requestedAt.localeCompare(a.requestedAt));
};

export const getAccess = async (id: string, view: SupportView): Promise<SupportAccessRequest> => {
  const institutionId = await institutionFor(view);
  const record = await call<BackendAccess>(API.accessRequest(id), { institutionId });
  const activity = record.sessionId
    ? await optional(call<{ items: ActivityItem[] }>(API.sessionActivity(record.sessionId), { query: { limit: 50 }, institutionId }))
    : null;
  return toAccess(record, activity?.items ?? []);
};

/** Asks for read access to the latest institution-only message on the ticket. */
export const requestAccess = async (ticketId: string, reason: string, durationMinutes: number): Promise<SupportAccessRequest> => {
  if (!restrictedMessages.get(ticketId)?.length) await getTicket(ticketId, 'platform');
  const resourceId = restrictedMessages.get(ticketId)?.at(-1);
  if (!resourceId) throw new Error('This ticket has no institution-only message to request access to.');
  const created = await write<BackendAccess>(
    API.accessRequests,
    { ticketId, scope: { type: 'ticket_message', resourceId, action: 'read' }, purpose: oneLine(reason), durationMinutes },
    'platform',
  );
  return toAccess(created);
};

const recordOf = async (id: string, view: SupportView): Promise<BackendAccess> => {
  const cached = accessRecords.get(id);
  if (cached) return cached;
  await getAccess(id, view);
  const loaded = accessRecords.get(id);
  if (!loaded) throw new Error('The access request could not be loaded.');
  return loaded;
};

export const approveAccess = async (id: string): Promise<SupportAccessRequest> => {
  const record = await recordOf(id, 'institution');
  await write(
    API.accessAction(id, 'approve'),
    { expectedRevision: record.revision, confirmed: true, scope: record.scope, durationMinutes: record.durationMinutes },
    'institution',
    record.revision,
  );
  return getAccess(id, 'institution');
};

export const rejectAccess = async (id: string, reason: string): Promise<SupportAccessRequest> => {
  const record = await recordOf(id, 'institution');
  await write(API.accessAction(id, 'reject'), { expectedRevision: record.revision, confirmed: true, reason: oneLine(reason) || undefined }, 'institution', record.revision);
  return getAccess(id, 'institution');
};

/** Ends an active session: revoked by the institution, or ended by Platform Support. */
export const closeSession = async (id: string, reason: string, view: SupportView): Promise<SupportAccessRequest> => {
  const record = await recordOf(id, view);
  if (!record.sessionId) throw new Error('This access request has no active session.');
  const action = view === 'platform' ? 'end' : 'revoke';
  await write(
    API.sessionAction(record.sessionId, action),
    { expectedRevision: record.revision, confirmed: true, reason: oneLine(reason) || 'Work complete' },
    view,
    record.revision,
  );
  return getAccess(id, view);
};

/** Reads the one message the session grants. */
export const readGrantedMessage = async (id: string): Promise<string | null> => {
  const record = await recordOf(id, 'platform');
  if (!record.sessionId || record.state !== 'active') return null;
  const result = await optional(
    call<{ kind: string; message?: { body: string } }>(API.ticket(record.ticketId), { query: { supportSessionId: record.sessionId } }),
  );
  backendChanges.notify();
  return result?.message?.body ?? null;
};

// ---------------------------------------------------------------- institution audit

interface BackendInstitutionEvent {
  id: string;
  family: string;
  institutionId: string;
  action: string;
  resourceType: string;
  requestId: string | null;
  occurredAt: string;
}

const CATEGORY_FOR_FAMILY: Record<string, AuditEvent['category']> = {
  'support-escalation': 'support',
  'temporary-access': 'session',
  configuration: 'config',
  'academic-structure': 'config',
};

const toInstitutionEvent = (record: BackendInstitutionEvent, institutionName: string | null): AuditEvent => ({
  id: record.id,
  reference: record.requestId ?? record.id.slice(0, 8),
  at: record.occurredAt,
  actorName: 'Institution account',
  actorRole: '',
  action: humanise(record.action),
  summary: humanise(record.family),
  targetLabel: humanise(record.resourceType),
  institutionId: record.institutionId,
  institutionName,
  category: CATEGORY_FOR_FAMILY[record.family] ?? 'user',
  scope: 'tenant',
  reason: null,
  result: '',
  context: [],
});

export const listInstitutionAudit = async (institutionName: string | null): Promise<AuditEvent[]> => {
  const institutionId = (await resolveInstitutionId()) ?? undefined;
  const items: BackendInstitutionEvent[] = [];
  let after: string | undefined;
  for (let page = 0; page < 10; page += 1) {
    const result = await call<{ items: BackendInstitutionEvent[]; nextCursor: string | null }>(API.audit, { query: { limit: 100, after }, institutionId });
    items.push(...result.items);
    if (!result.nextCursor) break;
    after = result.nextCursor;
  }
  return items.map((record) => toInstitutionEvent(record, institutionName)).sort((a, b) => b.at.localeCompare(a.at));
};

export const getInstitutionAuditEvent = async (id: string, institutionName: string | null): Promise<AuditEvent> =>
  toInstitutionEvent(await call<BackendInstitutionEvent>(API.auditEvent(id), { institutionId: (await resolveInstitutionId()) ?? undefined }), institutionName);
