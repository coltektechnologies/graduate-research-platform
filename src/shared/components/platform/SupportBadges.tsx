import { StatusBadge, type BadgeTone } from '@/shared/components/ui';
import type { AccessRequestStatus, TicketPriority, TicketStatus } from '@/shared/types/platform';
import { ACCESS_STATUS_LABELS, TICKET_PRIORITY_LABELS, TICKET_STATUS_LABELS } from './content';

const TICKET_TONES: Record<TicketStatus, BadgeTone> = {
  new: 'info',
  assigned: 'info',
  in_progress: 'warning',
  awaiting_institution: 'neutral',
  awaiting_access: 'warning',
  resolved: 'success',
  closed: 'neutral',
};
const PRIORITY_TONES: Record<TicketPriority, BadgeTone> = { low: 'neutral', normal: 'neutral', high: 'warning', critical: 'danger' };
const ACCESS_TONES: Record<AccessRequestStatus, BadgeTone> = {
  pending: 'warning',
  active: 'success',
  rejected: 'danger',
  expired: 'neutral',
  revoked: 'neutral',
  ended: 'neutral',
};

export function TicketStatusBadge({ status, label }: { status: TicketStatus; label?: string }) {
  return (
    <StatusBadge tone={TICKET_TONES[status]} dot pulse={status === 'awaiting_access'}>
      {label ?? TICKET_STATUS_LABELS[status]}
    </StatusBadge>
  );
}

export function AccessStatusBadge({ status, label }: { status: AccessRequestStatus; label?: string }) {
  return (
    <StatusBadge tone={ACCESS_TONES[status]} dot pulse={status === 'active'}>
      {label ?? ACCESS_STATUS_LABELS[status]}
    </StatusBadge>
  );
}

export function TicketPriorityBadge({ priority }: { priority: TicketPriority }) {
  return (
    <StatusBadge tone={PRIORITY_TONES[priority]} size="sm" pulse={priority === 'critical'}>
      {TICKET_PRIORITY_LABELS[priority]}
    </StatusBadge>
  );
}
