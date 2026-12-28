/** Report and export names as institution staff see them. */
export const OPERATIONAL_DATASETS = {
  research_cases: 'Research cases by stage',
  research_attention: 'Cases needing attention',
  research_submissions: 'Submissions',
  research_internal_reviews: 'Internal reviews',
  research_external_reviews: 'External reviews',
  research_corrections: 'Corrections',
  research_defense: 'Defenses',
  research_repository: 'Repository',
  research_graduation: 'Graduation',
  academic_structure: 'Academic structure',
  support: 'Support tickets',
} as const;

export const MANAGEMENT_DATASETS = {
  memberships: 'Memberships by role',
  research_workload: 'Research workload',
  research_metrics: 'Turnaround times',
  research_case_years: 'Cases by academic year',
  institution_lifecycle: 'Institution lifecycle',
} as const;

export type OperationalDataset = keyof typeof OPERATIONAL_DATASETS;
export type ManagementDataset = keyof typeof MANAGEMENT_DATASETS;
export type ReportDataset = OperationalDataset | ManagementDataset;

export const REPORTS_TEXT = {
  title: 'Reports',
  description: 'Operational and management figures for your institution, within your granted scope.',
  breadcrumb: 'Administration',
  families: { operational: 'Operational', management: 'Management' },
  familyLabel: 'Report family',
  dataset: 'Report',
  total: (count: number) => `${count.toLocaleString()} in total`,
  /** Shown when the person's report role covers one unit, not the whole institution. */
  scopeNote: (kind: string) => `Figures for your ${kind} only: your report permission covers this ${kind}, not the whole institution.`,
  columns: {
    kind: 'Item',
    status: 'Status',
    count: 'Count',
    measure: 'Measure',
    sample: 'Sample',
    average: 'Average',
    median: 'Median',
    onTime: 'On time',
    year: 'Academic year',
  },
  hours: (hours: number) => (hours >= 48 ? `${(hours / 24).toFixed(1)} days` : `${hours.toFixed(1)} hours`),
  percent: (rate: number) => `${Math.round(rate * 100)}%`,
  notAssigned: { no_matching_year: 'No matching academic year', overlapping_years: 'Overlapping academic years' },
  empty: 'No figures for this report yet.',
  exportLink: 'Export as CSV',
  forbiddenTitle: 'Reports are not part of your role',
  forbiddenText: 'Reading reports needs the report exporter role, which your account does not have. Ask whoever manages roles at your institution if you need these figures.',
  note: 'Reports count records only. Thesis content, reviewer comments and marks are never included.',
} as const;

export const EXPORTS_TEXT = {
  title: 'Exports',
  description: 'Request a private CSV file of a report. Files are prepared in the background and expire after a short time.',
  dataset: 'Report to export',
  request: 'Request export',
  requested: 'Export requested',
  requestedDetail: 'The file is being prepared. Refresh to check when it is ready.',
  listTitle: 'Your exports',
  listEmpty: 'No exports requested in this session.',
  refresh: 'Refresh',
  download: 'Download',
  downloaded: 'Export downloaded',
  states: { pending: 'Queued', running: 'Preparing', ready: 'Ready', denied: 'Not permitted', failed: 'Failed', expired: 'Expired' },
  requestedAt: (time: string) => `Requested ${time}`,
  expiresAt: (time: string) => `Available until ${time}`,
  fileName: (dataset: string) => `gale-${dataset.replace(/_/g, '-')}.csv`,
  note: 'Exports need an export permission on your account. Every request and download is recorded in the audit log.',
} as const;

export const REMINDER_KINDS = {
  graduate_school: 'Graduate School processing',
  internal_review: 'Internal review',
  external_response: 'External examiner response',
  external_report: 'External examiner report',
  student_correction: 'Student corrections',
  defense_scheduling: 'Defense scheduling',
  post_defense_correction: 'Corrections after defense',
  repository_processing: 'Repository processing',
} as const;

export type ReminderKind = keyof typeof REMINDER_KINDS;

export const REMINDERS_TEXT = {
  title: 'Reminder rules',
  description: 'When Gale sends automatic reminders for each stage. Leave a field empty to switch that reminder off.',
  breadcrumb: 'Workflows & policy',
  columns: { stage: 'Stage', before: 'Before due', repeat: 'Repeat when overdue', escalate: 'Escalate after', age: 'Stage age alert' },
  daysHint: 'Days',
  reason: 'Reason for change',
  reasonPlaceholder: 'For example: aligned with the Graduate School board decision of 3 December',
  save: 'Save reminder rules',
  saved: 'Reminder rules saved',
  reasonRequired: 'Give a reason for the change.',
  invalid: 'Use whole days between 1 and 365, or leave the field empty.',
  none: 'No automatic reminders are set. Add days for any stage to start sending them.',
  note: 'Reminders go to the people responsible for each stage. Changing rules does not resend reminders that were already sent.',
} as const;
