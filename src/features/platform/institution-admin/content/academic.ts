import type { Programme, QualificationLevel } from '@/shared/types/platform';

export const QUALIFICATION_LEVELS: readonly QualificationLevel[] = ['MSc', 'MA', 'MPhil', 'PhD'];

export const REVIEW_REQUIREMENT_LABELS: Record<Programme['internalReviewRequirement'], string> = {
  all_reviewers: 'All required internal reviewers',
  majority: 'Majority of internal reviewers',
  single: 'One internal reviewer',
};

export const SUPERVISOR_CATEGORY_LABELS: Record<Programme['supervisorCategories'][number], string> = {
  primary: 'Primary supervisor',
  co: 'Co-supervisor',
};

export const ACADEMIC_TEXT = {
  title: 'Academic setup',
  description: 'Institution-owned academic structure and calendar used for assignment, reporting and scoped access.',
  cards: {
    schools: { title: 'Schools / Faculties', meta: (active: number) => `${active} active academic units` },
    departments: { title: 'Departments', meta: (schools: number) => `Nested under ${schools} schools/faculties` },
    programmes: { title: 'Programmes', meta: (active: number, levels: number) => `${active} active · ${levels} levels` },
    years: { title: 'Academic years', meta: (current: string) => `${current} current` },
  },
  open: 'Open',
  modelTitle: 'Academic structure model',
  modelText:
    'Institution → School/Faculty → Department → Programme. Academic years and optional terms are institution-owned. Admission/cohort year remains separate from submission, defense and completion year.',
  note: 'Restructuring keeps history: inactive units remain on historical cases instead of being deleted.',
  active: 'Active',
  inactive: 'Inactive',
  edit: 'Edit',
  cancel: 'Cancel',
  save: 'Save',
} as const;

export const SCHOOLS_TEXT = {
  title: 'Schools / Faculties',
  description: 'Manage institution-defined top-level academic units.',
  add: 'Add school / faculty',
  departments: (n: number) => `${n} ${n === 1 ? 'department' : 'departments'}`,
  code: (code: string) => `Code ${code}`,
  note: 'Deactivating a school prevents new selection where policy applies but preserves existing departments, programmes and historical records.',
  dialogAdd: 'Add school / faculty',
  dialogEdit: 'Edit school / faculty',
  name: 'Name',
  codeLabel: 'Code',
  activeLabel: 'Active',
  activeHint: 'Inactive units stay on existing records but cannot be chosen for new ones.',
  saved: (name: string) => `${name} saved`,
  errors: { name: 'Enter a name.', code: 'Use 2 to 6 capital letters.', codeTaken: 'This code is already used.' },
  emptyTitle: 'No schools yet',
  emptyText: 'Add the first academic unit to start building the structure.',
} as const;

export const DEPARTMENTS_TEXT = {
  title: 'Departments',
  description: 'Manage departments within a school or faculty.',
  add: 'Add department',
  filter: 'School / Faculty',
  all: 'School / Faculty: All',
  programmes: (n: number) => `${n} ${n === 1 ? 'programme' : 'programmes'}`,
  meta: (school: string, code: string) => `${school} · ${code}`,
  dialogAdd: 'Add department',
  dialogEdit: 'Edit department',
  name: 'Name',
  codeLabel: 'Code',
  school: 'School / Faculty',
  activeLabel: 'Active',
  saved: (name: string) => `${name} saved`,
  errors: { name: 'Enter a name.', code: 'Use 2 to 6 capital letters.' },
  emptyTitle: 'No departments yet',
  emptyText: 'Departments sit under a school or faculty.',
} as const;

export const PROGRAMMES_TEXT = {
  title: 'Programmes',
  description: 'Programme catalogue and qualification-level configuration entry point.',
  add: 'Add programme',
  configure: 'Configure',
  supervisors: (n: number) => (n === 0 ? 'Supervision rules missing' : `${n} ${n === 1 ? 'supervisor' : 'supervisors'}`),
  dialogTitle: 'Add programme',
  name: 'Programme name',
  code: 'Programme code',
  level: 'Qualification level',
  department: 'Department',
  created: (name: string) => `${name} added`,
  createdDetail: 'Configure its supervision rules before cases start.',
  errors: { name: 'Enter a programme name.', code: 'Use 2 to 6 capital letters.' },
  gapBadge: 'Config gap',
  emptyTitle: 'No programmes yet',
  emptyText: 'Programmes belong to a department.',
} as const;

export const PROGRAMME_TEXT = {
  subtitle: (department: string) => `Programme configuration · ${department}`,
  level: 'Qualification level',
  code: 'Programme code',
  department: 'Department',
  status: 'Active status',
  supervisionTitle: 'Supervision requirements',
  minimum: 'Required supervisors (minimum)',
  categories: 'Required categories',
  categoriesHint: 'Select every supervisor category this programme requires.',
  supervisionNote: 'For thesis-based degrees, other programmes may require different counts or categories.',
  policyTitle: 'Programme policy',
  reviewRequirement: 'Internal review requirement',
  correctionDays: 'Default review deadline (days)',
  policyNote: 'Institution workflow defaults apply to every programme unless a programme-level configuration overrides them.',
  save: 'Save configuration',
  saved: 'Programme configuration saved',
  minimumError: 'Use a whole number from 1 to 5.',
  daysError: 'Use a whole number of days from 1 to 60.',
  categoryError: 'Select at least one category.',
  gapTitle: 'Supervision rules missing',
  gapText: 'Research cases in this programme cannot start until supervision requirements are configured.',
  activeToggle: 'Programme is active',
} as const;

export const YEARS_TEXT = {
  title: 'Academic years & terms',
  description: 'Manage institution calendar context while keeping different year concepts distinct.',
  add: 'Add academic year',
  currentTitle: (name: string) => `${name} · Current academic year`,
  dates: (start: string, end: string) => `Starts ${start} · ends ${end}`,
  badge: 'Calendar active',
  term: (name: string, start: string, end: string) => `${name}: ${start} – ${end}`,
  historyTitle: 'Academic year history',
  terms: (n: number) => `${n} ${n === 1 ? 'term' : 'terms'}`,
  statuses: { current: 'Current', closed: 'Closed', upcoming: 'Upcoming' },
  view: 'View',
  distinctionsTitle: 'Year distinctions matter',
  distinctionsText:
    'Admission/cohort year is not the same as thesis submission year, defense year or completion year. Gale keeps those concepts separate in records and reporting.',
  dialogTitle: 'Add academic year',
  name: 'Academic year',
  start: 'Start date',
  end: 'End date',
  termsLabel: 'Terms',
  termsHint: 'Two semesters are created. Adjust term dates later if needed.',
  created: (name: string) => `${name} added`,
  errors: { name: 'Use the format 2027/2028.', taken: 'This academic year already exists.', dates: 'The year must end after it starts.' },
  detailTitle: (name: string) => `Academic year ${name}`,
  close: 'Close',
} as const;
