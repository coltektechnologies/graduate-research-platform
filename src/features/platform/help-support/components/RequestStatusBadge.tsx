import { StatusBadge, type BadgeTone } from '@/shared/components/ui';
import type { TicketStatus } from '@/shared/types/platform';
import { REQUEST_STATUS_LABELS } from '@/features/platform/help-support/content';

const TONES: Record<TicketStatus, BadgeTone> = {
  new: 'info',
  assigned: 'info',
  in_progress: 'warning',
  awaiting_institution: 'neutral',
  awaiting_access: 'warning',
  resolved: 'success',
  closed: 'neutral',
};

/** Request status in the reporter's words. */
export function RequestStatusBadge({ status }: { status: TicketStatus }) {
  return (
    <StatusBadge tone={TONES[status]} dot pulse={status === 'in_progress'}>
      {REQUEST_STATUS_LABELS[status]}
    </StatusBadge>
  );
}
