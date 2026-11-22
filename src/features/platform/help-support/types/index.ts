import type { SupportTicket, TicketArea, TicketCategory } from '@/shared/types/platform';

/** Every Help & Support destination. Built by the app from its route paths. */
export interface HelpLinks {
  home: string;
  newRequest: string;
  requests: string;
  request: (requestId: string) => string;
}

export interface LinksProps {
  links: HelpLinks;
}

/** Who handles a request category. */
export type HelpRoute = 'institution_support' | 'institution_admin' | 'platform_support';

export interface HelpRequestInput {
  category: TicketCategory;
  title: string;
  area: TicketArea;
  caseRef: string;
  description: string;
}

export interface HelpContacts {
  institutionName: string;
  graduateSchoolEmail: string;
  supportEmail: string;
  phone: string;
}

export type HelpRequest = SupportTicket & { route: HelpRoute };
