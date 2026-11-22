import { StatusBadge, type BadgeTone } from '@/shared/components/ui';
import type { HealthSignal, InstitutionLifecycle } from '@/shared/types/platform';
import { HEALTH_SIGNAL_LABELS, LIFECYCLE_LABELS } from './content';

const LIFECYCLE_TONES: Record<InstitutionLifecycle, BadgeTone> = { onboarding: 'warning', pilot: 'info', active: 'success', suspended: 'danger', closed: 'neutral' };
const HEALTH_TONES: Record<HealthSignal, BadgeTone> = { healthy: 'success', attention: 'warning', degraded: 'danger' };

export function LifecycleBadge({ lifecycle, size }: { lifecycle: InstitutionLifecycle; size?: 'sm' | 'md' }) {
  return (
    <StatusBadge tone={LIFECYCLE_TONES[lifecycle]} size={size} dot>
      {LIFECYCLE_LABELS[lifecycle]}
    </StatusBadge>
  );
}

export function HealthSignalBadge({ signal, size }: { signal: HealthSignal; size?: 'sm' | 'md' }) {
  return (
    <StatusBadge tone={HEALTH_TONES[signal]} size={size} dot pulse={signal === 'degraded'}>
      {HEALTH_SIGNAL_LABELS[signal]}
    </StatusBadge>
  );
}
