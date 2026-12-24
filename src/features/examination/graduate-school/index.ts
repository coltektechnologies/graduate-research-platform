// Public API for the graduate-school feature. Export only what other modules may consume.
export { GraduateSchoolAddEnrolment } from './components/GraduateSchoolAddEnrolment';
export {
  GraduateSchoolCorrectionCycleOperations,
  GraduateSchoolPostDefenseCorrectionClearance,
} from './components/GraduateSchoolCorrections';
export { GraduateSchoolDashboard } from './components/GraduateSchoolDashboard';
export {
  GraduateSchoolAcademicFinalApproval,
  GraduateSchoolFinalApprovalQueue,
} from './components/GraduateSchoolFinalApproval';
export { GraduateSchoolGraduation } from './components/GraduateSchoolGraduation';
export { GraduateSchoolDefensesQueue } from './components/GraduateSchoolDefensesQueue';
export {
  GraduateSchoolActivateResearchCase,
  GraduateSchoolResearchCaseDetail,
  GraduateSchoolResearchCases,
} from './components/GraduateSchoolResearchCases';
export { GraduateSchoolStudentProfile } from './components/GraduateSchoolStudentProfile';
export { GraduateSchoolStudents } from './components/GraduateSchoolStudents';
export {
  GraduateSchoolSubmissionValidation,
  GraduateSchoolSubmissionValidationDetail,
} from './components/GraduateSchoolSubmissionValidation';
export {
  GraduateSchoolAssignSupervisors,
  GraduateSchoolReassignSupervisor,
  GraduateSchoolSupervisorProfile,
  GraduateSchoolSupervisors,
} from './components/GraduateSchoolSupervision';
export {
  GraduateSchoolAssignExternalExaminer,
  GraduateSchoolExternalDispatch,
  GraduateSchoolExternalDispatchDetail,
  GraduateSchoolExternalIdentity,
  GraduateSchoolExternalInvitationRecovery,
  GraduateSchoolExternalInvitations,
  GraduateSchoolExternalReportProcessing,
} from './components/GraduateSchoolExternalExamination';
export type { StudentListItem, StudentProfileView } from './api/studentsApi';
