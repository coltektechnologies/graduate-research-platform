import { StatusBadge } from '@/shared/components/ui';
import type { MembershipState } from '@/shared/types/platform';
import { MEMBERSHIP_STATE_LABELS } from '@/features/platform/institution-admin/content/common';

const STATE_TONES = { active: 'success', invited: 'info', suspended: 'warning', deactivated: 'neutral' } as const;

export function MembershipStateBadge({ state }: { state: MembershipState }) {
  return <StatusBadge tone={STATE_TONES[state]}>{MEMBERSHIP_STATE_LABELS[state]}</StatusBadge>;
}
