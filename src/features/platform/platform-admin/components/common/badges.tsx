import { StatusBadge } from '@/shared/components/ui';
import type {
  AccessRequestStatus,
  InstitutionLifecycle,
  MfaState,
  PilotTiming,
  PlatformRole,
  ReadinessState,
  StaffState,
  TicketStatus,
} from '@/shared/types/platform';
import { ATTENTION_LABELS, ATTENTION_TONES, LIFECYCLE_LABELS, PILOT_TIMING_LABELS, READINESS_LABELS } from '@/features/platform/platform-admin/content/common';
import { MFA_LABELS, PLATFORM_ROLE_LABELS, STAFF_STATE_LABELS } from '@/features/platform/platform-admin/content/staff';
import { ACCESS_STATUS_LABELS, TICKET_STATUS_LABELS } from '@/features/platform/platform-admin/content/support';
import type { AttentionLevel } from '@/features/platform/platform-admin/types';

const LIFECYCLE_TONES = { onboarding: 'warning', pilot: 'info', active: 'success', suspended: 'danger', closed: 'neutral' } as const;
const TIMING_TONES = { upcoming: 'info', active: 'success', ending_soon: 'warning', expired: 'danger' } as const;
const READINESS_TONES = { configured: 'success', pending: 'neutral', needs_action: 'warning' } as const;

export function LifecycleBadge({ lifecycle, size }: { lifecycle: InstitutionLifecycle; size?: 'sm' | 'md' }) {
  return (
    <StatusBadge tone={LIFECYCLE_TONES[lifecycle]} size={size} dot>
      {LIFECYCLE_LABELS[lifecycle]}
    </StatusBadge>
  );
}

export function PilotTimingBadge({ timing }: { timing: PilotTiming }) {
  return (
    <StatusBadge tone={TIMING_TONES[timing]} pulse={timing === 'ending_soon'} dot>
      {PILOT_TIMING_LABELS[timing]}
    </StatusBadge>
  );
}

export function AttentionBadge({ level }: { level: AttentionLevel }) {
  return <StatusBadge tone={ATTENTION_TONES[level]}>{ATTENTION_LABELS[level]}</StatusBadge>;
}

export function ReadinessBadge({ state }: { state: ReadinessState }) {
  return <StatusBadge tone={READINESS_TONES[state]}>{READINESS_LABELS[state]}</StatusBadge>;
}

const TICKET_TONES = { open: 'info', in_progress: 'warning', waiting: 'neutral', escalated: 'danger', resolved: 'success' } as const;
const ACCESS_TONES = { pending: 'warning', active: 'success', rejected: 'danger', expired: 'neutral', revoked: 'neutral', ended: 'neutral' } as const;
const STAFF_TONES = { active: 'success', invited: 'info', suspended: 'danger' } as const;
const MFA_TONES = { enabled: 'success', not_enrolled: 'neutral', reset_pending: 'warning' } as const;
const ROLE_TONES = { PLATFORM_ADMIN: 'info', PLATFORM_SUPPORT: 'info', OPERATIONS_VIEWER: 'neutral' } as const;

export function TicketStatusBadge({ status }: { status: TicketStatus }) {
  return (
    <StatusBadge tone={TICKET_TONES[status]} dot pulse={status === 'escalated'}>
      {TICKET_STATUS_LABELS[status]}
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

export function StaffStateBadge({ state }: { state: StaffState }) {
  return <StatusBadge tone={STAFF_TONES[state]}>{STAFF_STATE_LABELS[state]}</StatusBadge>;
}

export function MfaBadge({ mfa }: { mfa: MfaState }) {
  return <StatusBadge tone={MFA_TONES[mfa]}>{MFA_LABELS[mfa]}</StatusBadge>;
}

export function PlatformRoleBadge({ role }: { role: PlatformRole }) {
  return <StatusBadge tone={ROLE_TONES[role]}>{PLATFORM_ROLE_LABELS[role]}</StatusBadge>;
}
