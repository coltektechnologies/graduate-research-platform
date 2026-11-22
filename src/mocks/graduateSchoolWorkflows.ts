import type {
  ActionResult,
  GraduateSchoolWorkflowState,
  NewResearchCase,
  ReportRoute,
} from '@/features/examination/graduate-school/types/workflows';

const checklist = (missingItems: string[] = []) =>
  ['Internal clearance threshold', 'Thesis file present', 'Approval/report artifact', 'Declaration page', 'Institution form 3E'].map(
    (label) => ({ label, complete: !missingItems.includes(label) }),
  );

let workflow: GraduateSchoolWorkflowState = {
  cases: [
    {
      id: 'GR-2026-0142',
      student: 'Ama Osei',
      programme: 'MPhil Computer Science',
      stage: 'Internal review',
      owner: 'Dr. Ama Mensah',
      attention: 'Due soon',
      title: 'Privacy-Preserving Analytics for Smart University Learning Environments',
      nextAction: 'Validate the immutable thesis submission',
    },
    {
      id: 'GR-2026-0098',
      student: 'Daniel Mensah',
      programme: 'MPhil Computer Science',
      stage: 'Corrections in progress',
      owner: 'Student + supervisors',
      attention: 'Overdue',
      title: 'Trustworthy Data Systems for Graduate Research',
      nextAction: 'Verify the corrected methodology labels',
    },
    {
      id: 'GR-2026-0021',
      student: 'Akosua Boateng',
      programme: 'PhD Computer Science',
      stage: 'Research title',
      owner: 'Primary supervisor',
      attention: 'Manual attention',
      title: 'Responsible AI in Public University Services',
      nextAction: 'Review the proposed research title',
    },
    {
      id: 'GR-2025-0188',
      student: 'Kwame Asare',
      programme: 'MPhil Computer Science',
      stage: 'External report received',
      owner: 'Graduate School',
      attention: 'Action required',
      title: 'Adaptive learning analytics for public universities',
      nextAction: 'Process the external report and select a correction route',
    },
  ],
  validations: [
    {
      caseId: 'GR-2026-0142',
      student: 'Ama Osei',
      thesisVersion: 'Final Thesis v3',
      submitted: 'Submitted 07 Nov',
      status: 'New',
      fileName: 'thesis_final_v3.pdf',
      fileSize: '6.8 MB',
      fileChecks: 'Virus/file checks passed · metadata present',
      checklist: checklist(['Institution form 3E']),
    },
    {
      caseId: 'GR-2026-0181',
      student: 'Mavis Kusi',
      thesisVersion: 'Examination Copy v1',
      submitted: 'Submitted today',
      status: 'New',
      fileName: 'examination_copy_v1.pdf',
      fileSize: '7.1 MB',
      fileChecks: 'Virus/file checks passed · metadata present',
      checklist: checklist(),
    },
    {
      caseId: 'GR-2026-0099',
      student: 'Samuel Adu',
      thesisVersion: 'Final Thesis v2',
      submitted: 'Submitted today',
      status: 'New',
      fileName: 'final_thesis_v2.pdf',
      fileSize: '5.9 MB',
      fileChecks: 'Virus/file checks passed · metadata present',
      checklist: checklist(),
    },
  ],
  dispatches: [
    {
      caseId: 'GR-2025-0188',
      student: 'Kwame Asare',
      packageVersion: 'Examination Copy v1',
      status: 'Ready',
      note: 'External selected',
      examiner: 'Prof. Nana Owusu',
      examinerInstitution: 'University of Cape Coast',
      examinerSpeciality: 'AI & Systems',
      examinerAvailable: true,
      activeAssignments: 2,
      medianTurnaround: '18 days',
      responseDue: '10 Nov 2026',
      reportDue: '24 Nov 2026',
    },
    {
      caseId: 'GR-2026-0192',
      student: 'Mavis Kusi',
      packageVersion: 'Examination Copy v1',
      status: 'Blocked',
      note: 'No external assigned',
      responseDue: 'Not scheduled',
      reportDue: 'Not scheduled',
    },
    {
      caseId: 'GR-2026-0204',
      student: 'Samuel Adu',
      packageVersion: 'Final Thesis v2',
      status: 'Waiting',
      note: 'Invitation pending',
      responseDue: '10 Dec 2026',
      reportDue: '24 Dec 2026',
    },
  ],
  reports: [
    {
      caseId: 'GR-2025-0188',
      student: 'Kwame Asare',
      packageVersion: 'Examination Copy v1',
      title: 'Approved with Minor Corrections',
      decision: 'Approved with Minor Corrections',
      examiner: 'Prof. Nana Owusu',
      submitted: '6 Nov 2026',
      visibility: 'Student visibility: processed corrections only · full report restricted',
      requirements: [
        'Tighten evaluation-limitations discussion',
        'Correct two table captions',
        'Add citation for comparative baseline',
      ],
      selectedRoute: 'Internal verification',
      processed: false,
    },
  ],
  correctionCycles: [
    {
      caseId: 'GR-2026-0098',
      student: 'Daniel Mensah',
      cycle: 1,
      route: 'Internal verification route',
      source: 'Final Thesis v2 review · opened 29 Oct · corrected Final Thesis v3 submitted 7 Nov',
      opened: '29 Oct',
      owner: 'Internal Supervisor',
      deadline: '8 Nov 2026 · overdue',
      correctedVersion: 'Final Thesis v3',
      requirements: [
        { label: 'Clarify contribution boundary', status: 'Addressed' },
        { label: 'Correct methodology labels', status: 'Addressed' },
        { label: 'Expand limitation note', status: 'Awaiting verification' },
      ],
    },
  ],
  correctionClearances: [
    {
      caseId: 'GR-2026-0142',
      student: 'Ama Osei',
      defenseAttempt: 'Defense Attempt 1',
      outcome: 'Pass with Minor Corrections',
      defenseDate: '24 Oct 2026',
      panelItems: 3,
      submittedDate: '4 Nov',
      supervisor: 'Dr. Ama Mensah · 7 Nov',
      verifiedDate: '7 Nov',
      evidence: [
        { label: 'Panel item 1', status: 'Verified' },
        { label: 'Panel item 2', status: 'Verified' },
        { label: 'Panel item 3', status: 'Verified' },
        { label: 'Corrected final thesis', status: 'Verified' },
        { label: 'Internal supervisor verification', status: 'Verified' },
      ],
      cleared: false,
    },
  ],
  finalApprovals: [
    {
      caseId: 'GR-2026-0142',
      student: 'Ama Osei',
      items: [
        { label: 'Internal supervision / review', value: 'Complete', complete: true },
        { label: 'External review route', value: 'Complete', complete: true },
        { label: 'Defense attempt', value: 'Pass with Minor Corrections', complete: true },
        { label: 'Post-defense corrections', value: 'Cleared', complete: true },
        { label: 'Authoritative final thesis', value: 'Final Thesis v5', complete: true },
      ],
      authoritativeThesis: 'Final Thesis v5',
      granted: false,
    },
  ],
};

let nextCaseNumber = 1;
const listeners = new Set<() => void>();

export const getGraduateSchoolWorkflow = () => workflow;

export const subscribeToGraduateSchoolWorkflow = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

const publishWorkflow = () => listeners.forEach((listener) => listener());

const updateCaseStage = (caseId: string, stage: string, attention: GraduateSchoolWorkflowState['cases'][number]['attention']) => {
  workflow = {
    ...workflow,
    cases: workflow.cases.map((item) => (item.id === caseId ? { ...item, stage, attention } : item)),
  };
};

export const updateSubmissionValidation = (
  caseId: string,
  decision: 'validated' | 'blocked',
  reason = '',
): ActionResult => {
  const record = workflow.validations.find((item) => item.caseId === caseId);
  if (!record) return { ok: false, message: 'Submission validation record not found.' };
  if (decision === 'validated' && record.checklist.some((item) => !item.complete)) {
    return { ok: false, message: 'A required processing item is missing. Complete the checklist before validation.' };
  }
  if (decision === 'blocked' && !reason.trim()) {
    return { ok: false, message: 'Enter a reason before returning or blocking this submission.' };
  }

  workflow = {
    ...workflow,
    validations: workflow.validations.map((item) =>
      item.caseId === caseId
        ? { ...item, status: decision === 'validated' ? 'Validated' : 'Blocked', ...(reason ? { blockReason: reason } : {}) }
        : item,
    ),
  };
  if (decision === 'validated') updateCaseStage(caseId, 'Submission validated', 'Normal');
  publishWorkflow();
  return { ok: true };
};

export const confirmExternalDispatch = (caseId: string): ActionResult => {
  const record = workflow.dispatches.find((item) => item.caseId === caseId);
  if (!record) return { ok: false, message: 'External dispatch record not found.' };
  if (record.status !== 'Ready' || !record.examiner) {
    return { ok: false, message: 'Dispatch requires a ready package and an assigned external examiner.' };
  }

  workflow = {
    ...workflow,
    dispatches: workflow.dispatches.map((item) => (item.caseId === caseId ? { ...item, status: 'Dispatched' } : item)),
  };
  publishWorkflow();
  return { ok: true };
};

export const confirmExternalReportRoute = (caseId: string, route: ReportRoute): ActionResult => {
  const record = workflow.reports.find((item) => item.caseId === caseId);
  if (!record) return { ok: false, message: 'External report record not found.' };

  workflow = {
    ...workflow,
    reports: workflow.reports.map((item) => (item.caseId === caseId ? { ...item, selectedRoute: route, processed: true } : item)),
  };
  updateCaseStage(caseId, 'Corrections in progress', 'Normal');
  publishWorkflow();
  return { ok: true };
};

export const clearPostDefenseCorrections = (caseId: string): ActionResult => {
  const record = workflow.correctionClearances.find((item) => item.caseId === caseId);
  if (!record) return { ok: false, message: 'Post-defense correction record not found.' };
  if (record.evidence.some((item) => item.status !== 'Verified')) {
    return { ok: false, message: 'All correction evidence must be verified before clearing this stage.' };
  }

  workflow = {
    ...workflow,
    correctionClearances: workflow.correctionClearances.map((item) =>
      item.caseId === caseId ? { ...item, cleared: true } : item,
    ),
  };
  updateCaseStage(caseId, 'Ready for academic final approval', 'Normal');
  publishWorkflow();
  return { ok: true };
};

export const grantAcademicFinalApproval = (caseId: string): ActionResult => {
  const record = workflow.finalApprovals.find((item) => item.caseId === caseId);
  if (!record) return { ok: false, message: 'Academic final approval record not found.' };
  if (record.items.some((item) => !item.complete)) {
    return { ok: false, message: 'Complete every academic stage before granting final approval.' };
  }

  workflow = {
    ...workflow,
    finalApprovals: workflow.finalApprovals.map((item) => (item.caseId === caseId ? { ...item, granted: true } : item)),
  };
  updateCaseStage(caseId, 'Academically complete', 'Normal');
  publishWorkflow();
  return { ok: true };
};

export const activateGraduateSchoolCase = (input: NewResearchCase) => {
  const id = `GR-2026-${String(3000 + nextCaseNumber++).padStart(4, '0')}`;
  workflow = {
    ...workflow,
    cases: [
      {
        id,
        student: input.student,
        programme: input.programme,
        stage: input.stage,
        owner: input.owner,
        attention: 'Normal',
        title: input.note || 'Research title awaiting submission',
        nextAction: 'Assign programme-required internal supervisors',
      },
      ...workflow.cases,
    ],
  };
  publishWorkflow();
  return id;
};
