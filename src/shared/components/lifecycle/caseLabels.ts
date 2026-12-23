import type { BadgeTone } from '@/shared/components/ui';

/*
 * Labels for research case values exactly as the backend returns them
 * (GET /research-cases). Unknown values fall back to a readable form, so a
 * new backend value never breaks a screen.
 */

export type BackendCaseStage =
  | 'research_active'
  | 'internal_review'
  | 'ready_for_graduate_school'
  | 'graduate_school_processing'
  | 'awaiting_external_dispatch'
  | 'external_invitation_pending'
  | 'external_review_active'
  | 'external_report_received'
  | 'corrections_active'
  | 'correction_internal_verification'
  | 'correction_cleared'
  | 'eligible_for_defense'
  | 'defense_scheduled'
  | 'defense_completed'
  | 're_defense_required'
  | 'post_defense_corrections'
  | 'defense_failed'
  | 'closed';

export const CASE_STAGES: readonly BackendCaseStage[] = [
  'research_active',
  'internal_review',
  'ready_for_graduate_school',
  'graduate_school_processing',
  'awaiting_external_dispatch',
  'external_invitation_pending',
  'external_review_active',
  'external_report_received',
  'corrections_active',
  'correction_internal_verification',
  'correction_cleared',
  'eligible_for_defense',
  'defense_scheduled',
  'defense_completed',
  're_defense_required',
  'post_defense_corrections',
  'defense_failed',
  'closed',
];

const STAGE_LABELS: Record<BackendCaseStage, string> = {
  research_active: 'Research active',
  internal_review: 'Internal review',
  ready_for_graduate_school: 'Ready for Graduate School',
  graduate_school_processing: 'Graduate School processing',
  awaiting_external_dispatch: 'Awaiting external dispatch',
  external_invitation_pending: 'External invitation pending',
  external_review_active: 'External review',
  external_report_received: 'External report received',
  corrections_active: 'Corrections',
  correction_internal_verification: 'Correction verification',
  correction_cleared: 'Corrections cleared',
  eligible_for_defense: 'Eligible for defense',
  defense_scheduled: 'Defense scheduled',
  defense_completed: 'Defense completed',
  re_defense_required: 'Re-defense required',
  post_defense_corrections: 'Post-defense corrections',
  defense_failed: 'Defense failed',
  closed: 'Closed',
};

const STAGE_TONES: Partial<Record<BackendCaseStage, BadgeTone>> = {
  corrections_active: 'warning',
  correction_internal_verification: 'warning',
  post_defense_corrections: 'warning',
  re_defense_required: 'warning',
  defense_failed: 'danger',
  correction_cleared: 'success',
  defense_completed: 'success',
  closed: 'neutral',
};

const ACTION_OWNER_LABELS: Record<string, string> = {
  graduate_school: 'Graduate School',
  student: 'Student',
  primary_supervisor: 'Primary supervisor',
  internal_supervisors: 'Internal supervisors',
  academic_final_approver: 'Final approver',
  repository_officer: 'Repository officer',
};

const ATTENTION_LABELS: Record<string, string> = {
  normal: 'Normal',
  needs_attention: 'Needs attention',
  due_soon: 'Due soon',
  overdue: 'Overdue',
  blocked: 'Blocked',
  manual_attention_required: 'Manual attention required',
};

const ATTENTION_TONES: Record<string, BadgeTone> = {
  normal: 'neutral',
  needs_attention: 'warning',
  due_soon: 'warning',
  overdue: 'danger',
  blocked: 'danger',
  manual_attention_required: 'warning',
};

const TITLE_STATE_LABELS: Record<string, string> = {
  pending: 'No title yet',
  proposed: 'Title proposed',
  changes_requested: 'Title changes requested',
  approved: 'Title approved',
  amendment_pending: 'Title amendment pending',
};

const ENROLMENT_STATUS_LABELS: Record<string, string> = {
  active: 'Active',
  completed: 'Completed',
  graduated: 'Graduated',
  withdrawn: 'Withdrawn',
  suspended: 'Suspended',
  deferred: 'Deferred',
};

/** "submit_title_proposal" → "Submit title proposal". */
export const humanise = (value: string | null | undefined): string => {
  if (!value) return '—';
  const text = value.replace(/[._-]+/g, ' ').trim();
  return text.charAt(0).toUpperCase() + text.slice(1);
};

const label = (table: Record<string, string>, value: string | null | undefined) =>
  value ? (table[value] ?? humanise(value)) : '—';

export const stageLabel = (stage: string | null | undefined): string => label(STAGE_LABELS, stage);
export const stageTone = (stage: string | null | undefined): BadgeTone =>
  (stage ? STAGE_TONES[stage as BackendCaseStage] : undefined) ?? 'info';
export const actionOwnerLabel = (owner: string | null | undefined): string => label(ACTION_OWNER_LABELS, owner);
export const nextActionLabel = (action: string | null | undefined): string => humanise(action);
export const attentionLabel = (attention: string | null | undefined): string => label(ATTENTION_LABELS, attention);
export const attentionTone = (attention: string | null | undefined): BadgeTone =>
  (attention ? ATTENTION_TONES[attention] : undefined) ?? 'neutral';
export const titleStateLabel = (state: string | null | undefined): string => label(TITLE_STATE_LABELS, state);
export const enrolmentStatusLabel = (status: string | null | undefined): string => label(ENROLMENT_STATUS_LABELS, status);
