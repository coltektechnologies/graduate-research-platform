import type { SupportTicket } from '@/shared/types/platform';

/** True while a ticket still needs work. */
export const isTicketOpen = (ticket: Pick<SupportTicket, 'status'>): boolean => ticket.status !== 'resolved' && ticket.status !== 'closed';

/** High and critical tickets. */
export const isUrgentTicket = (ticket: Pick<SupportTicket, 'priority'>): boolean => ticket.priority === 'high' || ticket.priority === 'critical';

const STATUS_ORDER: Record<SupportTicket['status'], number> = {
  new: 0,
  assigned: 1,
  in_progress: 2,
  awaiting_access: 3,
  awaiting_institution: 4,
  resolved: 5,
  closed: 6,
};

const PRIORITY_ORDER: Record<SupportTicket['priority'], number> = { critical: 0, high: 1, normal: 2, low: 3 };

/** Queue order: open work first, then most urgent, then most recently updated. */
export const compareTickets = (a: SupportTicket, b: SupportTicket): number =>
  STATUS_ORDER[a.status] - STATUS_ORDER[b.status] || PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority] || b.updatedAt.localeCompare(a.updatedAt);
