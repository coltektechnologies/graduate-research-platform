import type { BadgeTone } from '@/shared/components/ui';
import type {
  Attention,
  CaseStage,
  ClearanceStatus,
  CorrectionRoute,
  CorrectionSource,
  CorrectionStatus,
  RepositoryAccess,
  ReviewStatus,
  SupervisorRole,
  TitleStatus,
  VersionStatus,
} from '@/shared/types/lifecycle';
import type { ProgressStep } from '@/shared/utils/lifecycle';

/* Research lifecycle labels shared by the student and academic workspaces. Owner: Developer B. */

export const STAGE_LABELS: Record<CaseStage, string> = {
  title_approval: 'Title approval',
  research_active: 'Research active',
  internal_review: 'Internal review',
  corrections: 'Corrections',
  department_clearance: 'Department clearance',
  external_review: 'External review',
  defense: 'Defense',
  completion: 'Completion',
  completed: 'Completed',
};

export const STAGE_TONES: Record<CaseStage, BadgeTone> = {
  title_approval: 'warning',
  research_active: 'info',
  internal_review: 'info',
  corrections: 'warning',
  department_clearance: 'warning',
  external_review: 'info',
  defense: 'info',
  completion: 'success',
  completed: 'neutral',
};

export const PROGRESS_LABELS: Record<ProgressStep, string> = {
  research_active: 'Research active',
  internal_review: 'Internal review',
  external_review: 'External review',
  defense: 'Defense',
  completion: 'Completion',
};

export const ATTENTION_LABELS: Record<Attention, string> = {
  normal: 'Normal',
  due_soon: 'Due soon',
  overdue: 'Overdue',
  action_required: 'Action required',
};

export const ATTENTION_TONES: Record<Attention, BadgeTone> = {
  normal: 'neutral',
  due_soon: 'warning',
  overdue: 'danger',
  action_required: 'info',
};

export const SUPERVISOR_ROLE_LABELS: Record<SupervisorRole, string> = {
  primary: 'Primary supervisor',
  co: 'Co-supervisor',
  committee: 'Committee member',
};

export const REVIEW_STATUS_LABELS: Record<ReviewStatus, string> = {
  pending: 'Pending',
  approved: 'Approved',
  changes_requested: 'Changes requested',
};

export const REVIEW_STATUS_TONES: Record<ReviewStatus, BadgeTone> = {
  pending: 'warning',
  approved: 'success',
  changes_requested: 'warning',
};

export const VERSION_STATUS_LABELS: Record<VersionStatus, string> = {
  internal_review: 'Internal review',
  changes_requested: 'Changes requested',
  approved: 'Approved',
  superseded: 'Superseded',
};

export const VERSION_STATUS_TONES: Record<VersionStatus, BadgeTone> = {
  internal_review: 'info',
  changes_requested: 'warning',
  approved: 'success',
  superseded: 'neutral',
};

export const TITLE_STATUS_LABELS: Record<TitleStatus, string> = {
  submitted: 'Submitted',
  changes_requested: 'Changes requested',
  approved: 'Approved',
  amendment_requested: 'Amendment requested',
  withdrawn: 'Withdrawn',
};

export const TITLE_STATUS_TONES: Record<TitleStatus, BadgeTone> = {
  submitted: 'info',
  changes_requested: 'warning',
  approved: 'success',
  amendment_requested: 'info',
  withdrawn: 'neutral',
};

export const CORRECTION_STATUS_LABELS: Record<CorrectionStatus, string> = {
  open: 'Changes required',
  submitted: 'Awaiting verification',
  cleared: 'Cleared',
};

export const CORRECTION_STATUS_TONES: Record<CorrectionStatus, BadgeTone> = {
  open: 'warning',
  submitted: 'info',
  cleared: 'success',
};

export const CORRECTION_SOURCE_LABELS: Record<CorrectionSource, string> = {
  internal: 'internal review',
  external: 'external review',
  post_defense: 'post-defense',
};

export const CORRECTION_ROUTE_LABELS: Record<CorrectionRoute, string> = {
  internal_verification: 'Internal verification only',
  external_rereview: 'External re-review',
};

export const CLEARANCE_STATUS_LABELS: Record<ClearanceStatus, string> = {
  pending: 'Awaiting HOD clearance',
  cleared: 'Cleared',
  returned: 'Returned',
};

export const CLEARANCE_STATUS_TONES: Record<ClearanceStatus, BadgeTone> = {
  pending: 'warning',
  cleared: 'success',
  returned: 'danger',
};

export const REPOSITORY_ACCESS_LABELS: Record<RepositoryAccess, string> = {
  open: 'Open access',
  institution: 'Institution only',
  embargoed: 'Embargoed',
};

export const REPOSITORY_ACCESS_TONES: Record<RepositoryAccess, BadgeTone> = {
  open: 'success',
  institution: 'info',
  embargoed: 'warning',
};

/** "Due tomorrow", "Due in 3 days", "Overdue by 2 days". */
export const dueLabel = (days: number): string => {
  if (days < -1) return `Overdue by ${-days} days`;
  if (days === -1) return 'Overdue by 1 day';
  if (days === 0) return 'Due today';
  if (days === 1) return 'Due tomorrow';
  return `Due in ${days} days`;
};

export const LIFECYCLE_TEXT = {
  progressTitle: 'Case progress',
  progressCurrent: (step: number) => `Step ${step}`,
  progressLabel: 'Research case progress',
  notTracked: '—',
} as const;
