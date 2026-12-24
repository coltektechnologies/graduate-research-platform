import type { SessionUser, SupportTicket, TicketCategory } from '@/shared/types/platform';
import type { HelpContacts, HelpRequest, HelpRequestInput, HelpRoute } from '@/features/platform/help-support/types';
import * as live from '@/features/platform/live/support';
import { getPolicy as getLivePolicy } from '@/features/platform/institution-admin/api/live';

export const subscribeToHelp = live.subscribeToSupportBackend;

/** Reference date for relative labels such as "Today". */
export const helpNow = (): Date => (new Date());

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
export const listMyRequests = (_user: SessionUser): Promise<HelpRequest[]> =>
  live.listTickets('mine').then((tickets) => tickets.map(toRequest));

export const getMyRequest = (id: string): Promise<HelpRequest> => (live.getTicket(id, 'mine').then(toRequest));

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
  liveContacts(user);

/** Creates a request routed by category. Technical issues go straight to Platform Support. */
export const createRequest = (user: SessionUser, input: HelpRequestInput): Promise<SupportTicket> =>
  live.createTicket({ category: input.category, area: input.area, title: input.title, description: input.description }, user.institutionId ? 'mine' : 'platform');

export const replyToRequest = (_user: SessionUser, id: string, body: string): Promise<SupportTicket> =>
  live.withTicket(id, 'mine', (ticket) => live.replyToTicket(ticket, body, 'mine'));

/** Sends a question from operations staff to the Platform Admin team. */
export const sendPlatformQuestion = (_user: SessionUser, subject: string): Promise<void> =>
  live.createTicket({ category: 'technical', area: 'other', title: subject, description: subject }, 'platform').then(() => undefined);
