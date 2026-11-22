import type { SupportAccessRequest, SupportTicket } from '@/shared/types/platform';

/** Every Platform Support destination. Built by the app from its route paths. */
export interface PlatformSupportLinks {
  dashboard: string;
  queue: string;
  ticket: (ticketId: string) => string;
  requestAccess: (ticketId: string) => string;
  accessStatus: (requestId: string) => string;
  session: (requestId: string) => string;
  health: string;
  incident: (incidentId: string) => string;
  audit: string;
  auditEvent: (eventId: string) => string;
}

export interface LinksProps {
  links: PlatformSupportLinks;
}

export interface SupportTicketView extends SupportTicket {
  institutionName: string;
  institutionShortName: string;
  access: SupportAccessRequest[];
}

export interface SupportAccessView extends SupportAccessRequest {
  institutionName: string;
  institutionShortName: string;
  ticketReference: string;
  ticketTitle: string;
}

export interface SupportDashboard {
  assignedToMe: number;
  unassigned: number;
  highPriority: number;
  pendingAccess: SupportAccessView[];
  activeSessions: SupportAccessView[];
  myQueue: SupportTicketView[];
  degradedServices: number;
}

export interface AccessRequestInput {
  module: string;
  caseRef: string;
  scope: string;
  reason: string;
  durationMinutes: number;
}
