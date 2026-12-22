import { roleLabel } from '@/shared/config/roles';
import { TICKET_AREA_LABELS } from '@/shared/components/platform';
import type { SessionUser, SupportTicket, TicketCategory } from '@/shared/types/platform';
import { createId, dataChanges, institutionsTable, MOCK_NOW, mockMutation, mockQuery, nowIso, policyStore, recordAudit, ticketsTable } from '@/mocks';
import type { HelpContacts, HelpRequest, HelpRequestInput, HelpRoute } from '@/features/platform/help-support/types';
import * as live from '@/features/platform/live/support';
import { USE_MOCKS } from '@/features/platform/live/request';
import { getPolicy as getLivePolicy } from '@/features/platform/institution-admin/api/live';

const FIRST_REFERENCE = 232;

let referenceSequence = FIRST_REFERENCE;

export const subscribeToHelp = USE_MOCKS ? dataChanges.subscribe : live.subscribeToSupportBackend;

/** Reference date for relative labels such as "Today". */
export const helpNow = (): Date => (USE_MOCKS ? MOCK_NOW : new Date());

/** Who handles each category. Academic and record questions never leave the institution. */
export const ROUTE_FOR_CATEGORY: Record<TicketCategory, HelpRoute> = {
  academic: 'institution_support',
  official_record: 'institution_admin',
  account: 'institution_admin',
  technical: 'platform_support',
};

const toRequest = (ticket: SupportTicket): HelpRequest => ({
  ...ticket,
  route: ticket.owner === 'platform' ? 'platform_support' : ROUTE_FOR_CATEGORY[ticket.category] === 'platform_support' ? 'institution_admin' : ROUTE_FOR_CATEGORY[ticket.category],
});

/** Requests raised by the signed-in user, newest first. */
export const listMyRequests = (user: SessionUser): Promise<HelpRequest[]> =>
  !USE_MOCKS
    ? live.listTickets('mine').then((tickets) => tickets.map(toRequest))
    : mockQuery(
    () =>
      ticketsTable
        .list()
        .filter((ticket) => ticket.reportedBy === user.name)
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
        .map(toRequest),
    { empty: () => [] },
  );

export const getMyRequest = (id: string): Promise<HelpRequest> => (USE_MOCKS ? mockQuery(() => toRequest(ticketsTable.get(id))) : live.getTicket(id, 'mine').then(toRequest));

/** Institution contacts shown on the help page. */
/** Live contacts come from the institution configuration when the user may read it. */
const liveContacts = async (user: SessionUser): Promise<HelpContacts | null> => {
  if (!user.institutionId) return null;
  const policy = await getLivePolicy().catch(() => null);
  return {
    institutionName: policy?.branding.displayName ?? user.context,
    graduateSchoolEmail: '',
    supportEmail: policy?.branding.supportEmail ?? '',
    phone: '',
  };
};

export const getHelpContacts = (user: SessionUser): Promise<HelpContacts | null> =>
  !USE_MOCKS
    ? liveContacts(user)
    : mockQuery(() => {
    if (!user.institutionId) return null;
    const institution = institutionsTable.find(user.institutionId);
    const branding = policyStore.get().branding;
    const sameTenant = policyStore.get().id === user.institutionId;
    return {
      institutionName: sameTenant ? branding.displayName : (institution?.name ?? user.context),
      graduateSchoolEmail: sameTenant ? branding.graduateSchoolEmail : '',
      supportEmail: sameTenant ? branding.supportEmail : '',
      phone: sameTenant ? branding.phone : '',
    };
  });

/** Creates a request routed by category. Technical issues go straight to Platform Support. */
export const createRequest = (user: SessionUser, input: HelpRequestInput): Promise<SupportTicket> =>
  !USE_MOCKS
    ? live.createTicket({ category: input.category, area: input.area, title: input.title, description: input.description }, user.institutionId ? 'mine' : 'platform')
    : mockMutation(() => {
    const now = nowIso();
    const technical = ROUTE_FOR_CATEGORY[input.category] === 'platform_support';
    referenceSequence += 1;
    const ticket: SupportTicket = {
      id: createId('tkt'),
      reference: `GL-SUP-${String(referenceSequence).padStart(4, '0')}`,
      institutionId: user.institutionId ?? '',
      title: input.title,
      summary: input.description,
      category: input.category,
      priority: 'normal',
      status: 'new',
      owner: technical ? 'platform' : 'institution',
      assignee: null,
      reportedBy: user.name,
      reportedByRole: roleLabel(user.role),
      area: input.area,
      module: TICKET_AREA_LABELS[input.area],
      caseRef: input.caseRef || null,
      createdAt: now,
      updatedAt: now,
      messages: [{ id: createId('msg'), at: now, author: user.name, authorRole: roleLabel(user.role), body: input.description }],
      investigation: [],
      escalationSummary: technical ? input.description : null,
      resolutionNote: null,
      version: 1,
    };
    ticketsTable.insert(ticket);
    recordAudit({
      actorName: user.name,
      actorRole: roleLabel(user.role),
      action: 'Support request created',
      summary: input.title,
      targetLabel: ticket.reference,
      institutionId: ticket.institutionId || null,
      institutionName: user.institutionId ? (institutionsTable.find(user.institutionId)?.name ?? null) : null,
      category: 'support',
      scope: 'tenant',
    });
    return ticket;
  });

export const replyToRequest = (user: SessionUser, id: string, body: string): Promise<SupportTicket> =>
  !USE_MOCKS
    ? live.withTicket(id, 'mine', (ticket) => live.replyToTicket(ticket, body, 'mine'))
    : mockMutation(() =>
    ticketsTable.update(id, (ticket) => ({
      messages: [...ticket.messages, { id: createId('msg'), at: nowIso(), author: user.name, authorRole: roleLabel(user.role), body }],
      status: ticket.status === 'resolved' || ticket.status === 'closed' || ticket.status === 'awaiting_institution' ? 'in_progress' : ticket.status,
      updatedAt: nowIso(),
    })),
  );

/** Sends a question from operations staff to the Platform Admin team. */
export const sendPlatformQuestion = (user: SessionUser, subject: string): Promise<void> =>
  !USE_MOCKS
    ? live.createTicket({ category: 'technical', area: 'other', title: subject, description: subject }, 'platform').then(() => undefined)
    : mockMutation(() => {
    recordAudit({
      actorName: user.name,
      actorRole: roleLabel(user.role),
      action: 'Question sent to Platform Admin',
      summary: subject,
      targetLabel: 'Platform Admin',
      institutionId: null,
      institutionName: null,
      category: 'support',
      scope: 'platform',
    });
  });
