import type { InstitutionLifecycle, PilotTiming, ReadinessState } from '@/shared/types/platform';
import type { AttentionLevel } from '@/features/platform/platform-admin/types';

export const LIFECYCLE_LABELS: Record<InstitutionLifecycle, string> = {
  onboarding: 'Onboarding',
  pilot: 'Pilot',
  active: 'Active',
  suspended: 'Suspended',
  closed: 'Closed',
};

export const PILOT_TIMING_LABELS: Record<PilotTiming, string> = {
  upcoming: 'Upcoming',
  active: 'Active',
  ending_soon: 'Ending soon',
  expired: 'Expired',
};

export const READINESS_LABELS: Record<ReadinessState, string> = {
  configured: 'Configured',
  pending: 'Pending',
  needs_action: 'Needs action',
};

export const ATTENTION_LABELS: Record<AttentionLevel, string> = {
  normal: 'Normal',
  review_soon: 'Review soon',
  decision_required: 'Decision required',
  suspended: 'Suspended',
};

/** Badge tone for each attention level. */
export const ATTENTION_TONES = {
  normal: 'success',
  review_soon: 'warning',
  decision_required: 'warning',
  suspended: 'danger',
} as const;

/** Wording shared by several Platform Admin screens. */
export const COMMON_TEXT = {
  open: 'Open',
  view: 'View',
  cancel: 'Cancel',
  back: 'Back',
  institutions: 'Institutions',
  noPilot: 'No pilot window',
  daysRemaining: (days: number) => `${days} ${days === 1 ? 'day' : 'days'} remaining`,
  startsIn: (days: number) => `Starts in ${days} ${days === 1 ? 'day' : 'days'}`,
  endsIn: (days: number) => `Ends in ${days} ${days === 1 ? 'day' : 'days'}`,
  expiredAgo: (days: number) => (days === 0 ? 'Expired today' : `Expired ${days} ${days === 1 ? 'day' : 'days'} ago`),
  immutable: 'Immutable',
  reauth: {
    title: 'Verify your identity again',
    description: 'This sensitive platform operation requires recent privileged re-authentication. The pending change has not been applied.',
    reason: 'Reason: protected Platform Admin operation',
    continueNote: 'Your current session can continue after successful verification.',
    password: 'Password',
    passwordHint: 'Enter the password for your COLTEK work account.',
    passwordRequired: 'Enter your password.',
    passwordInvalid: 'That password was not accepted.',
    confirm: 'Re-authenticate',
    verified: 'Identity verified',
  },
  conflict: {
    title: 'Record changed',
    description: 'Another administrator saved a newer version while you were working. Your unsaved values are preserved; review the latest record before retrying.',
    loaded: (version: number) => `Loaded version: ${version}`,
    latest: (version: number) => `Latest version: ${version}`,
    review: 'Review latest',
    retry: 'Reapply & retry',
  },
  emptyFiltered: {
    title: 'No matching records',
    description: 'No records match these filters. This is different from having no records at all.',
    clear: 'Clear filters',
  },
} as const;
