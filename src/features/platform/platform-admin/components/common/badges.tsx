export { AccessStatusBadge, LifecycleBadge, TicketStatusBadge } from '@/shared/components/platform';
import { StatusBadge } from '@/shared/components/ui';
import type {
  MfaState,
  PilotTiming,
  PlatformRole,
  ReadinessState,
  StaffState,
} from '@/shared/types/platform';
import { ATTENTION_LABELS, ATTENTION_TONES, PILOT_TIMING_LABELS, READINESS_LABELS } from '@/features/platform/platform-admin/content/common';
import { MFA_LABELS, PLATFORM_ROLE_LABELS, STAFF_STATE_LABELS } from '@/features/platform/platform-admin/content/staff';
import type { AttentionLevel } from '@/features/platform/platform-admin/types';

const TIMING_TONES = { upcoming: 'info', active: 'success', ending_soon: 'warning', expired: 'danger' } as const;
const READINESS_TONES = { configured: 'success', pending: 'neutral', needs_action: 'warning' } as const;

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

const STAFF_TONES = { active: 'success', invited: 'info', suspended: 'danger' } as const;
const MFA_TONES = { enabled: 'success', not_enrolled: 'neutral', reset_pending: 'warning' } as const;
const ROLE_TONES = { PLATFORM_ADMIN: 'info', PLATFORM_SUPPORT: 'info', OPERATIONS_VIEWER: 'neutral' } as const;

export function StaffStateBadge({ state }: { state: StaffState }) {
  return <StatusBadge tone={STAFF_TONES[state]}>{STAFF_STATE_LABELS[state]}</StatusBadge>;
}

export function MfaBadge({ mfa }: { mfa: MfaState }) {
  return <StatusBadge tone={MFA_TONES[mfa]}>{MFA_LABELS[mfa]}</StatusBadge>;
}

export function PlatformRoleBadge({ role }: { role: PlatformRole }) {
  return <StatusBadge tone={ROLE_TONES[role]}>{PLATFORM_ROLE_LABELS[role]}</StatusBadge>;
}
