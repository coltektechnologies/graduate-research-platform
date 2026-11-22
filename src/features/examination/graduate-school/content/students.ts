export const STUDENTS_TEXT = {
  title: 'Students',
  description: 'Institution-local student profiles and programme-specific enrolments.',
  search: 'Search name, index or email',
  programme: 'Programme',
  cohort: 'Cohort',
  status: 'Status',
  attention: 'Attention',
  allOptions: 'All',
  normal: 'Normal',
  overdue: 'Overdue',
  actionRequired: 'Action required',
  needsAttention: 'Needs attention',
  addEnrolment: 'Add enrolment',
  open: 'Open',
  emptyTitle: 'No students match these filters',
  emptyDescription: 'Try adjusting your search or clearing one or more filters.',
  profile: 'Institution-local student profile',
  officialDetails: 'Official student details',
  institutionalEmail: 'Institutional email',
  studentIdentifier: 'Student identifier',
  profileStatus: 'Profile status',
  enrolments: 'Enrolments',
  currentEnrolment: 'Current enrolment',
  completed: 'Completed',
  cohortDetails: (cohort: string, academicYear: string, indexNumber: string) =>
    `Cohort ${cohort} · ${academicYear} · Index ${indexNumber}`,
  openCase: 'Open case',
  institutionNote:
    'Cross-university student histories are not automatically linked in V1. This profile contains only UENR-managed student identity and enrolments.',
  addEnrolmentTitle: 'Add enrolment',
  addEnrolmentDescription: 'Create a programme-specific enrolment without duplicating the institution student identity.',
  existingProfile: 'Existing profile',
  selectProfile: 'Select an existing student',
  findProfile: 'Choose a student profile to attach this enrolment to.',
  profileFound: (name: string) => `Student profile found: ${name}`,
  profileReused: 'Existing UENR student identity will be reused. This action creates a new enrolment, not a new student account.',
  programmeField: 'Programme',
  admissionYear: 'Admission / cohort year',
  academicYear: 'Academic year',
  indexNumber: 'Student / index number',
  enrolmentStatus: 'Enrolment status',
  school: 'School / Faculty',
  department: 'Department',
  semester: 'Semester / term',
  create: 'Create enrolment',
  cancel: 'Cancel',
  afterCreate: 'After creation, the enrolment can receive its own research case, supervisors, identifiers and academic history.',
  createdTitle: 'Enrolment created',
  createdDescription: (name: string) => `The new enrolment was added to ${name}'s student profile.`,
  duplicateIndex: 'This index number is already in use. Enter a unique index number.',
  missingProfile: 'Select an existing student profile before creating an enrolment.',
  notFoundTitle: 'Student profile not found',
  backToStudents: 'Back to students',
} as const;

export const PROGRAMME_OPTIONS = [
  { value: 'PhD Computer Science', label: 'PhD Computer Science' },
  { value: 'MPhil Computer Science', label: 'MPhil Computer Science' },
  { value: 'MPhil Data Science', label: 'MPhil Data Science' },
] as const;

export const SCHOOL_OPTIONS = [
  { value: 'School of Sciences', label: 'School of Sciences' },
  { value: 'School of Engineering', label: 'School of Engineering' },
  { value: 'School of Natural Resources', label: 'School of Natural Resources' },
] as const;

export const DEPARTMENT_OPTIONS = [
  { value: 'Computer Science & Informatics', label: 'Computer Science & Informatics' },
  { value: 'Data Science', label: 'Data Science' },
] as const;

export const SEMESTER_OPTIONS = [
  { value: 'Semester 1', label: 'Semester 1' },
  { value: 'Semester 2', label: 'Semester 2' },
] as const;

export const ENROLMENT_STATUS_OPTIONS = [
  { value: 'Active', label: 'Active' },
  { value: 'Completed', label: 'Completed' },
] as const;
