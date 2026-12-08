import type {
  CaseActivity,
  CorrectionCycle,
  DepartmentClearance,
  RepositoryRecord,
  ResearchCase,
  Review,
  StoredFile,
  SupervisionMember,
  ThesisVersion,
  TitleEntry,
} from '@/shared/types/lifecycle';

/*
 * Sample research lifecycle data (Figma 06 and 07). Owner: Developer B.
 * People and dates follow the design frames. Signed-in sample accounts:
 * usr_student (Frederick), usr_supervisor (Dr. Ama Mensah), usr_hod (Prof. Kwabena Asante).
 */

const MB = 1_000_000;
const UENR = 'University of Energy and Natural Resources';
const CS = 'Computer Science & Informatics';
const DS = 'Data Science';

/** Academic staff referenced by the sample cases. */
export const STAFF = {
  amaMensah: { userId: 'usr_supervisor', name: 'Dr. Ama Mensah', specialisation: 'Computer Science' },
  kwesiBoateng: { userId: 'usr_kwesi_boateng', name: 'Dr. Kwesi Boateng', specialisation: 'Artificial Intelligence' },
  esiAppiah: { userId: 'usr_esi_appiah', name: 'Dr. Esi Appiah', specialisation: 'Data Science' },
  yawOfori: { userId: 'usr_yaw_ofori', name: 'Prof. Yaw Ofori', specialisation: 'Distributed Systems' },
  kofiBoateng: { userId: 'usr_kofi_boateng', name: 'Prof. Kofi Boateng', specialisation: 'Human-Computer Interaction' },
} as const;

/** Department each Head of Department oversees. */
export const HOD_DEPARTMENTS: Record<string, string> = {
  usr_hod: CS,
};

type StaffKey = keyof typeof STAFF;
const member = (key: StaffKey, role: SupervisionMember['role']): SupervisionMember => ({ ...STAFF[key], role });

const file = (name: string, sizeMb: number, uploadedAt: string): StoredFile => ({ name, sizeBytes: Math.round(sizeMb * MB), uploadedAt });

const version = (
  id: string,
  kind: ThesisVersion['kind'],
  number: number,
  fileName: string,
  sizeMb: number,
  submittedAt: string,
  status: ThesisVersion['status'],
  answersCycleId: string | null = null,
): ThesisVersion => ({ id, kind, number, file: file(fileName, sizeMb, submittedAt), submittedAt, status, answersCycleId });

const title = (id: string, text: string, status: TitleEntry['status'], at: string, note = '', decided?: { by: string; at: string; comment?: string }): TitleEntry => ({
  id,
  title: text,
  status,
  at,
  note,
  comment: decided?.comment ?? null,
  decidedBy: decided?.by ?? null,
  decidedAt: decided?.at ?? null,
});

let activitySeq = 0;
const act = (at: string, text: string, actor: CaseActivity['actor'], studentVisible = true): CaseActivity => ({
  id: `act_seed_${++activitySeq}`,
  at,
  text,
  actor,
  studentVisible,
});

interface ReviewSeed {
  id: string;
  caseId: string;
  kind?: Review['kind'];
  subjectId: string;
  reviewer: StaffKey;
  role: Review['reviewerRole'];
  status: Review['status'];
  dueAt: string;
  decidedAt?: string;
  comment?: string;
  attachment?: StoredFile;
  cycleId?: string;
}

const review = (seed: ReviewSeed): Review => ({
  id: seed.id,
  caseId: seed.caseId,
  kind: seed.kind ?? 'thesis',
  subjectId: seed.subjectId,
  reviewerId: STAFF[seed.reviewer].userId,
  reviewerName: STAFF[seed.reviewer].name,
  reviewerRole: seed.role,
  status: seed.status,
  dueAt: seed.dueAt,
  decidedAt: seed.decidedAt ?? null,
  comment: seed.comment ?? null,
  attachment: seed.attachment ?? null,
  cycleId: seed.cycleId ?? null,
  version: 1,
});

const baseCase = (fields: Omit<ResearchCase, 'version' | 'institution' | 'workingDraft' | 'defense' | 'externalReport' | 'completedAt' | 'titles' | 'versions'> & Partial<ResearchCase>): ResearchCase => ({
  institution: UENR,
  workingDraft: { file: null, savedAt: null },
  versions: [],
  defense: null,
  externalReport: null,
  completedAt: null,
  titles: [],
  version: 1,
  ...fields,
});

export const SEED_CASES: ResearchCase[] = [
  baseCase({
    id: 'GR-2026-0142',
    studentId: 'frederick-owusu-bonsu',
    studentUserId: 'usr_student',
    studentName: 'Frederick Owusu-Bonsu',
    programme: 'MPhil Computer Science',
    department: CS,
    academicYear: '2026/2027',
    status: 'active',
    stage: 'internal_review',
    attention: 'due_soon',
    actionOwner: 'Dr. Kwesi Boateng',
    nextAction: 'Co-supervisor decision on Final Thesis v3',
    dueAt: '2026-11-11T17:00:00Z',
    supervisors: [member('amaMensah', 'primary'), member('kwesiBoateng', 'co')],
    titles: [
      title('ttl_0142_1', 'Adaptive Memory Management in Deep Learning', 'changes_requested', '2026-09-07T09:00:00Z', 'Initial proposal after the research methods module.', { by: 'Dr. Ama Mensah', at: '2026-09-08T10:00:00Z', comment: 'Narrow the scope to GPU memory during training.' }),
      title('ttl_0142_2', 'Adaptive GPU Memory Management for Deep Learning Models', 'changes_requested', '2026-09-10T09:00:00Z', 'Narrowed to GPU memory.', { by: 'Dr. Ama Mensah', at: '2026-09-11T10:00:00Z', comment: 'Focus on training rather than inference.' }),
      title('ttl_0142_3', 'Adaptive Memory Management for Deep Learning Training', 'approved', '2026-09-13T09:00:00Z', 'Focused on training workloads.', { by: 'Dr. Ama Mensah', at: '2026-09-14T11:20:00Z' }),
    ],
    workingDraft: { file: file('thesis_working_draft.pdf', 6.2, '2026-11-10T07:48:00Z'), savedAt: '2026-11-10T07:48:00Z' },
    versions: [
      version('ver_0142_d1', 'draft', 1, 'thesis_draft_v1.pdf', 5.8, '2026-10-01T09:00:00Z', 'approved'),
      version('ver_0142_f2', 'final', 2, 'thesis_final_v2.pdf', 6.1, '2026-10-22T09:00:00Z', 'changes_requested'),
      version('ver_0142_f3', 'final', 3, 'thesis_final_v3.pdf', 6.4, '2026-11-07T09:10:00Z', 'internal_review', 'cyc_0142_1'),
    ],
    activity: [
      act('2026-11-10T07:48:00Z', 'Working draft saved', 'student'),
      act('2026-11-08T16:42:00Z', 'Dr. Ama Mensah approved Final Thesis v3', 'supervisor'),
      act('2026-11-08T14:22:00Z', 'Dr. Ama Mensah opened Final Thesis v3', 'supervisor'),
      act('2026-11-07T09:10:00Z', 'Final Thesis v3 formally submitted', 'student'),
      act('2026-10-29T14:12:00Z', 'Final Thesis v2 returned for revision', 'supervisor'),
      act('2026-09-14T11:20:00Z', 'Research title approved', 'supervisor'),
    ],
  }),
  baseCase({
    id: 'GR-2025-0038',
    studentId: 'frederick-owusu-bonsu',
    studentUserId: 'usr_student',
    studentName: 'Frederick Owusu-Bonsu',
    programme: 'BSc Computer Science',
    department: CS,
    academicYear: '2025',
    status: 'completed',
    stage: 'completed',
    attention: 'normal',
    actionOwner: '—',
    nextAction: 'No further action',
    dueAt: null,
    completedAt: '2025-08-18T10:00:00Z',
    supervisors: [member('amaMensah', 'primary'), member('kofiBoateng', 'co')],
    titles: [title('ttl_0038_1', 'Speech-to-Text Support for Individuals with Hearing Impairments', 'approved', '2024-11-02T09:00:00Z', '', { by: 'Dr. Ama Mensah', at: '2024-11-05T09:00:00Z' })],
    versions: [version('ver_0038_f1', 'final', 1, 'speech_to_text_final.pdf', 4.9, '2025-05-02T09:00:00Z', 'approved')],
    defense: { title: 'BSc Computer Science Project Defense', startsAt: '2025-06-20T10:00:00Z', venue: 'Lecture Theatre 3', panelSize: 3, attempt: 1, versionLabel: 'Final Thesis v1', outcome: 'Pass' },
    activity: [
      act('2025-08-29T09:00:00Z', 'Repository record published', 'graduate_school'),
      act('2025-08-18T10:00:00Z', 'Academic completion recorded', 'graduate_school'),
      act('2025-06-20T12:00:00Z', 'Defense outcome recorded: Pass', 'graduate_school'),
    ],
  }),
  baseCase({
    id: 'GR-2026-0151',
    studentId: 'ama-osei',
    studentUserId: null,
    studentName: 'Ama Osei',
    programme: 'MPhil Computer Science',
    department: CS,
    academicYear: '2026/2027',
    status: 'active',
    stage: 'internal_review',
    attention: 'due_soon',
    actionOwner: 'Dr. Ama Mensah',
    nextAction: 'Supervisor decision on Final Thesis v3',
    dueAt: '2026-11-11T17:00:00Z',
    supervisors: [member('amaMensah', 'primary'), member('kwesiBoateng', 'co')],
    titles: [title('ttl_0151_1', 'Federated Learning for Campus Energy Forecasting', 'approved', '2026-02-10T09:00:00Z', '', { by: 'Dr. Ama Mensah', at: '2026-02-14T09:00:00Z' })],
    versions: [
      version('ver_0151_d1', 'draft', 1, 'osei_draft_v1.pdf', 5.2, '2026-09-20T09:00:00Z', 'approved'),
      version('ver_0151_f2', 'final', 2, 'osei_final_v2.pdf', 6.5, '2026-10-20T09:00:00Z', 'changes_requested'),
      version('ver_0151_f3', 'final', 3, 'thesis_final_v3.pdf', 6.8, '2026-11-07T09:10:00Z', 'internal_review', 'cyc_0151_1'),
    ],
    activity: [
      act('2026-11-07T09:10:00Z', 'Student submitted Final Thesis v3', 'student'),
      act('2026-10-29T14:12:00Z', 'Final Thesis v2 returned for revision', 'supervisor'),
      act('2026-02-14T09:00:00Z', 'Research title approved', 'supervisor'),
    ],
  }),
  baseCase({
    id: 'GR-2026-0098',
    studentId: 'daniel-mensah',
    studentUserId: null,
    studentName: 'Daniel Mensah',
    programme: 'MPhil Computer Science',
    department: CS,
    academicYear: '2026/2027',
    status: 'active',
    stage: 'corrections',
    attention: 'overdue',
    actionOwner: 'Dr. Ama Mensah',
    nextAction: 'Verify correction cycle 1',
    dueAt: '2026-11-08T17:00:00Z',
    supervisors: [member('amaMensah', 'primary'), member('yawOfori', 'co')],
    titles: [title('ttl_0098_1', 'Trustworthy Data Systems for Graduate Research', 'approved', '2025-11-03T09:00:00Z', '', { by: 'Dr. Ama Mensah', at: '2025-11-06T09:00:00Z' })],
    versions: [
      version('ver_0098_f2', 'final', 2, 'mensah_final_v2.pdf', 6.5, '2026-10-15T09:00:00Z', 'changes_requested'),
      version('ver_0098_f3', 'final', 3, 'mensah_final_v3.pdf', 6.8, '2026-11-07T11:00:00Z', 'internal_review', 'cyc_0098_1'),
    ],
    activity: [
      act('2026-11-07T11:00:00Z', 'Corrected Final Thesis v3 submitted for verification', 'student'),
      act('2026-11-07T09:00:00Z', "Dr. Ama Mensah commented on Daniel's correction", 'supervisor', false),
      act('2026-10-29T10:00:00Z', 'Correction cycle 1 opened on Final Thesis v2', 'supervisor'),
    ],
  }),
  baseCase({
    id: 'GR-2026-0021',
    studentId: 'akosua-boateng',
    studentUserId: null,
    studentName: 'Akosua Boateng',
    programme: 'PhD Computer Science',
    department: CS,
    academicYear: '2026/2027',
    status: 'active',
    stage: 'title_approval',
    attention: 'action_required',
    actionOwner: 'Dr. Ama Mensah',
    nextAction: 'Review the proposed research title',
    dueAt: '2026-11-16T17:00:00Z',
    supervisors: [member('amaMensah', 'primary'), member('kwesiBoateng', 'committee')],
    titles: [title('ttl_0021_1', 'Privacy-Preserving Analytics for Smart University Learning Environments', 'submitted', '2026-11-09T09:00:00Z', 'Scope refined after the previous supervision meeting.')],
    activity: [act('2026-11-09T09:00:00Z', 'Proposed research title submitted', 'student')],
  }),
  baseCase({
    id: 'GR-2025-0188',
    studentId: 'kwame-asare',
    studentUserId: null,
    studentName: 'Kwame Asare',
    programme: 'MPhil Data Science',
    department: DS,
    academicYear: '2026/2027',
    status: 'active',
    stage: 'external_review',
    attention: 'normal',
    actionOwner: 'Graduate School',
    nextAction: 'Student corrections under internal verification route',
    dueAt: null,
    supervisors: [member('amaMensah', 'primary'), member('esiAppiah', 'co')],
    titles: [title('ttl_0188_1', 'Adaptive Learning Analytics for Public Universities', 'approved', '2025-03-01T09:00:00Z', '', { by: 'Dr. Ama Mensah', at: '2025-03-04T09:00:00Z' })],
    versions: [version('ver_0188_e1', 'final', 1, 'examination_copy_v1.pdf', 7.1, '2026-09-01T09:00:00Z', 'approved')],
    externalReport: {
      outcome: 'Approved with Minor Corrections',
      examiner: 'Prof. Nana Owusu',
      submittedAt: '2026-11-06T09:00:00Z',
      reviewedVersion: 'Examination Copy v1',
      route: 'internal_verification',
      requirements: ['Tighten discussion of evaluation limitations.', 'Correct two table captions.', 'Add citation for comparative baseline.'],
    },
    activity: [act('2026-11-06T09:00:00Z', 'External report received', 'graduate_school')],
  }),
  baseCase({
    id: 'GR-2026-0181',
    studentId: 'mavis-kusi',
    studentUserId: null,
    studentName: 'Mavis Kusi',
    programme: 'MPhil Data Science',
    department: DS,
    academicYear: '2026/2027',
    status: 'active',
    stage: 'internal_review',
    attention: 'due_soon',
    actionOwner: 'Dr. Ama Mensah',
    nextAction: 'Co-supervisor decision on Final Thesis v2',
    dueAt: '2026-11-13T17:00:00Z',
    supervisors: [member('esiAppiah', 'primary'), member('amaMensah', 'co')],
    titles: [title('ttl_0181_1', 'Explainable Credit Scoring for Rural Microfinance', 'approved', '2026-01-12T09:00:00Z', '', { by: 'Dr. Esi Appiah', at: '2026-01-15T09:00:00Z' })],
    versions: [version('ver_0181_f2', 'final', 2, 'kusi_final_v2.pdf', 5.9, '2026-11-05T09:00:00Z', 'internal_review')],
    activity: [
      act('2026-11-08T10:00:00Z', 'Dr. Esi Appiah approved Final Thesis v2', 'supervisor'),
      act('2026-11-05T09:00:00Z', 'Student submitted Final Thesis v2', 'student'),
    ],
  }),
  baseCase({
    id: 'GR-2026-0099',
    studentId: 'samuel-adu',
    studentUserId: null,
    studentName: 'Samuel Adu',
    programme: 'MPhil Computer Science',
    department: CS,
    academicYear: '2026/2027',
    status: 'active',
    stage: 'internal_review',
    attention: 'normal',
    actionOwner: 'Supervisory committee',
    nextAction: 'Committee review of Draft Thesis v1',
    dueAt: '2026-11-20T17:00:00Z',
    supervisors: [member('yawOfori', 'primary'), member('amaMensah', 'committee')],
    titles: [title('ttl_0099_1', 'Energy-Aware Scheduling for Edge Clusters', 'approved', '2026-03-02T09:00:00Z', '', { by: 'Prof. Yaw Ofori', at: '2026-03-06T09:00:00Z' })],
    versions: [version('ver_0099_d1', 'draft', 1, 'adu_draft_v1.pdf', 4.4, '2026-11-06T09:00:00Z', 'internal_review')],
    activity: [act('2026-11-06T09:00:00Z', 'Student submitted Draft Thesis v1', 'student')],
  }),
  baseCase({
    id: 'GR-2026-0117',
    studentId: 'yaw-boakye',
    studentUserId: null,
    studentName: 'Yaw Boakye',
    programme: 'MPhil Computer Science',
    department: CS,
    academicYear: '2026/2027',
    status: 'active',
    stage: 'department_clearance',
    attention: 'action_required',
    actionOwner: 'Head of Department',
    nextAction: 'Departmental clearance of Final Thesis v2',
    dueAt: '2026-11-14T17:00:00Z',
    supervisors: [member('kwesiBoateng', 'primary'), member('amaMensah', 'committee')],
    titles: [title('ttl_0117_1', 'Low-Resource Speech Recognition for Twi', 'approved', '2026-01-20T09:00:00Z', '', { by: 'Dr. Kwesi Boateng', at: '2026-01-24T09:00:00Z' })],
    versions: [version('ver_0117_f2', 'final', 2, 'boakye_final_v2.pdf', 6.0, '2026-10-30T09:00:00Z', 'approved')],
    activity: [
      act('2026-11-09T12:00:00Z', 'Departmental clearance requested', 'system'),
      act('2026-11-09T11:30:00Z', 'Supervisory committee cleared Final Thesis v2', 'supervisor'),
    ],
  }),
  baseCase({
    id: 'GR-2026-0064',
    studentId: 'efua-ansah',
    studentUserId: null,
    studentName: 'Efua Ansah',
    programme: 'MPhil Computer Science',
    department: CS,
    academicYear: '2026/2027',
    status: 'active',
    stage: 'external_review',
    attention: 'normal',
    actionOwner: 'Graduate School',
    nextAction: 'External examination',
    dueAt: null,
    supervisors: [member('kwesiBoateng', 'primary')],
    titles: [title('ttl_0064_1', 'Blockchain Records for Land Title Registration', 'approved', '2025-12-01T09:00:00Z', '', { by: 'Dr. Kwesi Boateng', at: '2025-12-04T09:00:00Z' })],
    versions: [version('ver_0064_f1', 'final', 1, 'ansah_final_v1.pdf', 5.5, '2026-10-10T09:00:00Z', 'approved')],
    activity: [act('2026-10-30T10:00:00Z', 'Departmental clearance granted', 'hod')],
  }),
];

export const SEED_REVIEWS: Review[] = [
  review({ id: 'rev_0142_d1_ama', caseId: 'GR-2026-0142', subjectId: 'ver_0142_d1', reviewer: 'amaMensah', role: 'primary', status: 'approved', dueAt: '2026-10-08T17:00:00Z', decidedAt: '2026-10-08T10:00:00Z', comment: 'Cleared internal draft review. Proceed to the final thesis.' }),
  review({ id: 'rev_0142_f2_ama', caseId: 'GR-2026-0142', subjectId: 'ver_0142_f2', reviewer: 'amaMensah', role: 'primary', status: 'changes_requested', dueAt: '2026-10-29T17:00:00Z', decidedAt: '2026-10-29T14:12:00Z', comment: 'Clarify the stability-controller architecture and strengthen the methodology diagram. The main contribution is clearer, but these issues should be resolved before the next review.', attachment: file('supervisor_review_v2.pdf', 0.64, '2026-10-29T14:12:00Z'), cycleId: 'cyc_0142_1' }),
  review({ id: 'rev_0142_f3_ama', caseId: 'GR-2026-0142', subjectId: 'ver_0142_f3', reviewer: 'amaMensah', role: 'primary', status: 'approved', dueAt: '2026-11-11T17:00:00Z', decidedAt: '2026-11-08T16:42:00Z', comment: 'The revised memory-control architecture is now clearly described. Proceed pending co-supervisor review.' }),
  review({ id: 'rev_0142_f3_kwesi', caseId: 'GR-2026-0142', subjectId: 'ver_0142_f3', reviewer: 'kwesiBoateng', role: 'co', status: 'pending', dueAt: '2026-11-11T17:00:00Z' }),

  review({ id: 'rev_0151_f2_ama', caseId: 'GR-2026-0151', subjectId: 'ver_0151_f2', reviewer: 'amaMensah', role: 'primary', status: 'changes_requested', dueAt: '2026-10-29T17:00:00Z', decidedAt: '2026-10-29T14:12:00Z', comment: 'Strengthen the evaluation chapter and justify the federated aggregation choice.', cycleId: 'cyc_0151_1' }),
  review({ id: 'rev_0151_f3_ama', caseId: 'GR-2026-0151', subjectId: 'ver_0151_f3', reviewer: 'amaMensah', role: 'primary', status: 'pending', dueAt: '2026-11-11T17:00:00Z' }),
  review({ id: 'rev_0151_f3_kwesi', caseId: 'GR-2026-0151', subjectId: 'ver_0151_f3', reviewer: 'kwesiBoateng', role: 'co', status: 'pending', dueAt: '2026-11-11T17:00:00Z' }),

  review({ id: 'rev_0098_f2_ama', caseId: 'GR-2026-0098', subjectId: 'ver_0098_f2', reviewer: 'amaMensah', role: 'primary', status: 'changes_requested', dueAt: '2026-10-29T17:00:00Z', decidedAt: '2026-10-29T10:00:00Z', comment: 'Three corrections are required before clearance. See the correction cycle.', cycleId: 'cyc_0098_1' }),
  review({ id: 'rev_0098_f3_ama', caseId: 'GR-2026-0098', subjectId: 'ver_0098_f3', reviewer: 'amaMensah', role: 'primary', status: 'pending', dueAt: '2026-11-08T17:00:00Z' }),
  review({ id: 'rev_0098_f3_yaw', caseId: 'GR-2026-0098', subjectId: 'ver_0098_f3', reviewer: 'yawOfori', role: 'co', status: 'approved', dueAt: '2026-11-08T17:00:00Z', decidedAt: '2026-11-08T09:00:00Z', comment: 'Corrections look complete from my side.' }),

  review({ id: 'rev_0021_t1_ama', caseId: 'GR-2026-0021', kind: 'title', subjectId: 'ttl_0021_1', reviewer: 'amaMensah', role: 'primary', status: 'pending', dueAt: '2026-11-16T17:00:00Z' }),

  review({ id: 'rev_0181_f2_esi', caseId: 'GR-2026-0181', subjectId: 'ver_0181_f2', reviewer: 'esiAppiah', role: 'primary', status: 'approved', dueAt: '2026-11-13T17:00:00Z', decidedAt: '2026-11-08T10:00:00Z', comment: 'Methodology is sound. Minor typographical fixes can be handled at the final copy.' }),
  review({ id: 'rev_0181_f2_ama', caseId: 'GR-2026-0181', subjectId: 'ver_0181_f2', reviewer: 'amaMensah', role: 'co', status: 'pending', dueAt: '2026-11-13T17:00:00Z' }),

  review({ id: 'rev_0099_d1_yaw', caseId: 'GR-2026-0099', subjectId: 'ver_0099_d1', reviewer: 'yawOfori', role: 'primary', status: 'pending', dueAt: '2026-11-20T17:00:00Z' }),
  review({ id: 'rev_0099_d1_ama', caseId: 'GR-2026-0099', subjectId: 'ver_0099_d1', reviewer: 'amaMensah', role: 'committee', status: 'pending', dueAt: '2026-11-20T17:00:00Z' }),

  review({ id: 'rev_0117_f2_kwesi', caseId: 'GR-2026-0117', subjectId: 'ver_0117_f2', reviewer: 'kwesiBoateng', role: 'primary', status: 'approved', dueAt: '2026-11-09T17:00:00Z', decidedAt: '2026-11-08T15:00:00Z', comment: 'Ready for departmental clearance.' }),
  review({ id: 'rev_0117_f2_ama', caseId: 'GR-2026-0117', subjectId: 'ver_0117_f2', reviewer: 'amaMensah', role: 'committee', status: 'approved', dueAt: '2026-11-09T17:00:00Z', decidedAt: '2026-11-09T11:30:00Z', comment: 'Committee concurs with the primary supervisor.' }),
];

export const SEED_CYCLES: CorrectionCycle[] = [
  {
    id: 'cyc_0142_1',
    caseId: 'GR-2026-0142',
    number: 1,
    source: 'internal',
    route: 'internal_verification',
    sourceVersionId: 'ver_0142_f2',
    requestedAt: '2026-10-29T14:12:00Z',
    dueAt: '2026-11-08T17:00:00Z',
    requirements: [
      { id: 'req_0142_1', label: 'Clarify the stability-controller architecture.', addressed: true, verified: true },
      { id: 'req_0142_2', label: 'Add evidence for the memory-threshold discussion.', addressed: true, verified: true },
      { id: 'req_0142_3', label: 'Correct the methodology diagram labels.', addressed: true, verified: true },
    ],
    workingFile: file('thesis_correction_cycle_1.pdf', 6.6, '2026-11-06T08:04:00Z'),
    response: 'All three requested changes are addressed in chapters 3 and 4.',
    correctedVersionId: 'ver_0142_f3',
    status: 'cleared',
    verifierId: STAFF.amaMensah.userId,
    returnNotes: [],
    version: 1,
  },
  {
    id: 'cyc_0151_1',
    caseId: 'GR-2026-0151',
    number: 1,
    source: 'internal',
    route: 'internal_verification',
    sourceVersionId: 'ver_0151_f2',
    requestedAt: '2026-10-29T14:12:00Z',
    dueAt: '2026-11-08T17:00:00Z',
    requirements: [
      { id: 'req_0151_1', label: 'Strengthen the evaluation chapter.', addressed: true, verified: true },
      { id: 'req_0151_2', label: 'Justify the federated aggregation choice.', addressed: true, verified: true },
    ],
    workingFile: null,
    response: 'Evaluation expanded with two new baselines; aggregation choice justified in section 3.4.',
    correctedVersionId: 'ver_0151_f3',
    status: 'cleared',
    verifierId: STAFF.amaMensah.userId,
    returnNotes: [],
    version: 1,
  },
  {
    id: 'cyc_0098_1',
    caseId: 'GR-2026-0098',
    number: 1,
    source: 'internal',
    route: 'internal_verification',
    sourceVersionId: 'ver_0098_f2',
    requestedAt: '2026-10-29T10:00:00Z',
    dueAt: '2026-11-08T17:00:00Z',
    requirements: [
      { id: 'req_0098_1', label: 'Clarify contribution boundary', addressed: true, verified: true },
      { id: 'req_0098_2', label: 'Correct methodology labels', addressed: true, verified: true },
      { id: 'req_0098_3', label: 'Expand experiment limitation note', addressed: true, verified: false },
    ],
    workingFile: null,
    response: 'All three corrections addressed; methodology figure and limitation discussion updated.',
    correctedVersionId: 'ver_0098_f3',
    status: 'submitted',
    verifierId: STAFF.amaMensah.userId,
    returnNotes: [],
    version: 1,
  },
];

export const SEED_CLEARANCES: DepartmentClearance[] = [
  { id: 'clr_0117', caseId: 'GR-2026-0117', versionId: 'ver_0117_f2', status: 'pending', requestedAt: '2026-11-09T12:00:00Z', decidedAt: null, decidedBy: null, remarks: null, version: 1 },
  { id: 'clr_0064', caseId: 'GR-2026-0064', versionId: 'ver_0064_f1', status: 'cleared', requestedAt: '2026-10-27T09:00:00Z', decidedAt: '2026-10-30T10:00:00Z', decidedBy: 'Prof. Kwabena Asante', remarks: 'Formatting and department requirements met.', version: 2 },
];

const record = (fields: Omit<RepositoryRecord, 'institution'>): RepositoryRecord => ({ institution: UENR, ...fields });

export const SEED_REPOSITORY: RepositoryRecord[] = [
  record({ id: 'rec_0038', title: 'Speech-to-Text Support for Individuals with Hearing Impairments', author: 'Frederick Owusu-Bonsu', programme: 'BSc Computer Science', department: CS, year: 2025, supervisors: ['Dr. Ama Mensah', 'Prof. Kofi Boateng'], keywords: ['speech recognition', 'accessibility', 'Ghanaian English'], abstract: 'This study investigates a web-based speech-to-text support system intended to improve access to spoken communication for individuals with hearing impairments. The repository record preserves the approved completed research output and its institutional metadata.', access: 'open', completedAt: '2025-08-18T10:00:00Z', publishedAt: '2025-08-29T10:00:00Z', file: file('speech_to_text_final.pdf', 4.9, '2025-08-29T10:00:00Z') }),
  record({ id: 'rec_0041', title: 'Deep Learning for Taro Leaf Disease Detection', author: 'Akua Mensah', programme: 'BSc Computer Science', department: CS, year: 2025, supervisors: ['Dr. Kwesi Boateng'], keywords: ['computer vision', 'agriculture', 'CNN'], abstract: 'A convolutional neural network is trained on field images to detect taro leaf blight early, supporting smallholder farmers with a mobile diagnostic tool.', access: 'institution', completedAt: '2025-08-20T10:00:00Z', publishedAt: '2025-09-02T10:00:00Z', file: file('taro_leaf_detection.pdf', 5.3, '2025-09-02T10:00:00Z') }),
  record({ id: 'rec_0077', title: 'Adaptive Checkpointing for GPU Memory Stability', author: 'Daniel Osei', programme: 'MPhil Computer Science', department: CS, year: 2026, supervisors: ['Dr. Ama Mensah'], keywords: ['GPU', 'checkpointing', 'deep learning'], abstract: 'An adaptive checkpointing scheme reduces out-of-memory failures during large-model training while bounding the recomputation overhead.', access: 'embargoed', completedAt: '2026-07-14T10:00:00Z', publishedAt: '2026-07-30T10:00:00Z', file: file('adaptive_checkpointing.pdf', 6.1, '2026-07-30T10:00:00Z') }),
  record({ id: 'rec_0081', title: 'Solar Microgrid Demand Forecasting with Gradient Boosting', author: 'Kojo Antwi', programme: 'MPhil Data Science', department: DS, year: 2026, supervisors: ['Dr. Esi Appiah'], keywords: ['energy', 'forecasting', 'machine learning'], abstract: 'Gradient boosted models forecast hourly demand on rural solar microgrids, improving battery dispatch decisions.', access: 'open', completedAt: '2026-06-30T10:00:00Z', publishedAt: '2026-07-12T10:00:00Z', file: file('microgrid_forecasting.pdf', 5.0, '2026-07-12T10:00:00Z') }),
  record({ id: 'rec_0085', title: 'Mobile Money Fraud Detection Using Graph Neural Networks', author: 'Abena Owusu', programme: 'MPhil Data Science', department: DS, year: 2026, supervisors: ['Dr. Esi Appiah', 'Dr. Ama Mensah'], keywords: ['fraud detection', 'graph neural networks', 'fintech'], abstract: 'Transaction graphs from a mobile money operator are used to train a graph neural network that flags fraudulent transfers in near real time.', access: 'institution', completedAt: '2026-05-18T10:00:00Z', publishedAt: '2026-06-01T10:00:00Z', file: file('momo_fraud_gnn.pdf', 6.7, '2026-06-01T10:00:00Z') }),
  record({ id: 'rec_0090', title: 'Edge Caching Strategies for Rural Telemedicine', author: 'Kwabena Darko', programme: 'MPhil Computer Science', department: CS, year: 2024, supervisors: ['Prof. Yaw Ofori'], keywords: ['edge computing', 'telemedicine', 'caching'], abstract: 'Edge caching policies are evaluated for delivering medical imaging to rural clinics over constrained links.', access: 'open', completedAt: '2024-08-10T10:00:00Z', publishedAt: '2024-08-25T10:00:00Z', file: file('edge_caching_telemedicine.pdf', 4.6, '2024-08-25T10:00:00Z') }),
  record({ id: 'rec_0093', title: 'Twi Sentiment Analysis on Social Media', author: 'Esi Mensah', programme: 'BSc Computer Science', department: CS, year: 2024, supervisors: ['Dr. Kwesi Boateng'], keywords: ['natural language processing', 'Twi', 'sentiment'], abstract: 'A sentiment corpus of Twi social media posts is built and used to benchmark transformer and classical classifiers.', access: 'open', completedAt: '2024-08-12T10:00:00Z', publishedAt: '2024-08-28T10:00:00Z', file: file('twi_sentiment.pdf', 3.9, '2024-08-28T10:00:00Z') }),
];
