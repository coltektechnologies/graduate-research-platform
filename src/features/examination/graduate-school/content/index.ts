export const GRADUATE_SCHOOL_DASHBOARD_TEXT = {
  title: 'Graduate School dashboard',
  description: 'Operational queues across the research cases in your scope.',
  attentionTitle: (count: number) => `${count} case${count === 1 ? '' : 's'} need${count === 1 ? 's' : ''} attention`,
  attentionClear: 'No cases need attention',
  attentionDescription: 'Cases that are overdue, due soon, blocked or flagged for manual attention.',
  viewAttention: 'Review cases',
  metricsLabel: 'Queue summary',
  queuesTitle: 'Operational queues',
  openQueue: 'Open',
  error: 'Dashboard counts could not be loaded',
  restricted: 'Your role cannot read operational reports, so queue counts are hidden.',
} as const;

/** Headline figures: each sums the case stages it lists. */
export const GRADUATE_SCHOOL_METRICS = [
  { label: 'Ready for Graduate School', stages: ['ready_for_graduate_school', 'graduate_school_processing'] },
  { label: 'Awaiting dispatch', stages: ['awaiting_external_dispatch', 'external_invitation_pending'] },
  { label: 'External review active', stages: ['external_review_active'] },
  { label: 'Reports received', stages: ['external_report_received'] },
] as const;

export const GRADUATE_SCHOOL_QUEUES = [
  {
    id: 'submission-validation',
    label: 'Submission validation',
    stages: ['ready_for_graduate_school', 'graduate_school_processing'],
    description: 'Submitted thesis versions awaiting Graduate School validation',
    destination: 'reviews',
  },
  {
    id: 'external-dispatch',
    label: 'External dispatch',
    stages: ['awaiting_external_dispatch', 'external_invitation_pending'],
    description: 'Validated examination copies not yet with an external examiner',
    destination: 'externalAssignments',
  },
  {
    id: 'defense-readiness',
    label: 'Defense readiness',
    stages: ['eligible_for_defense', 're_defense_required'],
    description: 'Eligible students not yet scheduled',
    destination: 'defenses',
  },
  {
    id: 'post-defense-corrections',
    label: 'Post-defense corrections',
    stages: ['post_defense_corrections'],
    description: 'Correction stages awaiting clearance',
    destination: 'defenses',
  },
  {
    id: 'archival-repository',
    label: 'Archival / repository',
    stages: ['defense_completed'],
    description: 'Completed defenses moving to final approval and repository',
    destination: 'repository',
  },
] as const;
export const GS_DASHBOARD_TEXT = {
  eyebrow: 'Graduate School',
  title: 'Examination pipeline',
  description: 'Candidates moving from intake to final deposit.',
  metrics: [
    { id: 'intake', label: 'Awaiting intake', value: 6 },
    { id: 'vetting', label: 'In vetting', value: 4 },
    { id: 'examiners', label: 'Examiner approvals', value: 3 },
    { id: 'defenses', label: 'Defences this month', value: 5 },
  ],
} as const;
