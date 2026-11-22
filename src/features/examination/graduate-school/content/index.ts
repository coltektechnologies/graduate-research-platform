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
