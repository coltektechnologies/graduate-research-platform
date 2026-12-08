import { StatusBadge } from '@/shared/components/ui';
import type { Attention, CaseStage, ClearanceStatus, CorrectionStatus, RepositoryAccess, ReviewStatus, TitleStatus, VersionStatus } from '@/shared/types/lifecycle';
import {
  ATTENTION_LABELS,
  ATTENTION_TONES,
  CLEARANCE_STATUS_LABELS,
  CLEARANCE_STATUS_TONES,
  CORRECTION_STATUS_LABELS,
  CORRECTION_STATUS_TONES,
  REPOSITORY_ACCESS_LABELS,
  REPOSITORY_ACCESS_TONES,
  REVIEW_STATUS_LABELS,
  REVIEW_STATUS_TONES,
  STAGE_LABELS,
  STAGE_TONES,
  TITLE_STATUS_LABELS,
  TITLE_STATUS_TONES,
  VERSION_STATUS_LABELS,
  VERSION_STATUS_TONES,
} from './content';

interface BadgeProps<S> {
  status: S;
  /** Overrides the default label, e.g. "Due tomorrow". */
  label?: string;
  size?: 'sm' | 'md';
}

export function StageBadge({ status, label, size }: BadgeProps<CaseStage>) {
  return <StatusBadge tone={STAGE_TONES[status]} size={size}>{label ?? STAGE_LABELS[status]}</StatusBadge>;
}

export function AttentionBadge({ status, label, size }: BadgeProps<Attention>) {
  return (
    <StatusBadge tone={ATTENTION_TONES[status]} size={size} dot={status === 'overdue'} pulse={status === 'overdue'}>
      {label ?? ATTENTION_LABELS[status]}
    </StatusBadge>
  );
}

export function ReviewStatusBadge({ status, label, size }: BadgeProps<ReviewStatus>) {
  return <StatusBadge tone={REVIEW_STATUS_TONES[status]} size={size}>{label ?? REVIEW_STATUS_LABELS[status]}</StatusBadge>;
}

export function VersionStatusBadge({ status, label, size }: BadgeProps<VersionStatus>) {
  return <StatusBadge tone={VERSION_STATUS_TONES[status]} size={size}>{label ?? VERSION_STATUS_LABELS[status]}</StatusBadge>;
}

export function TitleStatusBadge({ status, label, size }: BadgeProps<TitleStatus>) {
  return <StatusBadge tone={TITLE_STATUS_TONES[status]} size={size}>{label ?? TITLE_STATUS_LABELS[status]}</StatusBadge>;
}

export function CorrectionStatusBadge({ status, label, size }: BadgeProps<CorrectionStatus>) {
  return <StatusBadge tone={CORRECTION_STATUS_TONES[status]} size={size}>{label ?? CORRECTION_STATUS_LABELS[status]}</StatusBadge>;
}

export function ClearanceStatusBadge({ status, label, size }: BadgeProps<ClearanceStatus>) {
  return <StatusBadge tone={CLEARANCE_STATUS_TONES[status]} size={size}>{label ?? CLEARANCE_STATUS_LABELS[status]}</StatusBadge>;
}

export function RepositoryAccessBadge({ status, label, size }: BadgeProps<RepositoryAccess>) {
  return <StatusBadge tone={REPOSITORY_ACCESS_TONES[status]} size={size}>{label ?? REPOSITORY_ACCESS_LABELS[status]}</StatusBadge>;
}
