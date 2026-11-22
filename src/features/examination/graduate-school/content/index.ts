export const GRADUATE_SCHOOL_DASHBOARD_TEXT = {
  title: 'Graduate School dashboard',
  description: 'Operational queues · University of Energy and Natural Resources',
  attentionTitle: '18 cases need attention',
  attentionDescription:
    'Overdue reviews, received external reports, unscheduled defense-ready students and post-defense corrections require action.',
  viewAllQueues: 'View all queues',
  metricsLabel: 'Queue summary',
  queuesTitle: 'Operational queues',
  openQueue: 'Open',
} as const;

export const GRADUATE_SCHOOL_METRICS = [
  { label: 'New submissions', value: 6, status: '2 due soon', tone: 'info' },
  { label: 'Awaiting dispatch', value: 4, status: '1 blocked', tone: 'warning' },
  { label: 'Overdue reviews', value: 3, status: 'Escalate', tone: 'danger' },
  { label: 'Reports received', value: 5, status: 'Process', tone: 'success' },
] as const;

export const GRADUATE_SCHOOL_QUEUES = [
  {
    id: 'submission-validation',
    label: 'Submission validation',
    count: 6,
    description: 'New immutable thesis versions awaiting validation',
    destination: 'reviews',
  },
  {
    id: 'external-dispatch',
    label: 'External dispatch',
    count: 4,
    description: 'Validated examination copies not yet dispatched',
    destination: 'externalAssignments',
  },
  {
    id: 'defense-readiness',
    label: 'Defense readiness',
    count: 7,
    description: 'Eligible students not yet scheduled',
    destination: 'defenses',
  },
  {
    id: 'post-defense-corrections',
    label: 'Post-defense corrections',
    count: 2,
    description: 'Correction stages awaiting clearance',
    destination: 'defenses',
  },
  {
    id: 'archival-repository',
    label: 'Archival / repository',
    count: 5,
    description: 'Academically approved theses awaiting processing',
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
