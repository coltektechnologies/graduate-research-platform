// Public API for the graduate-school feature. Export only what other modules may consume.
export { GraduateSchoolAddEnrolment } from './components/GraduateSchoolAddEnrolment';
export {
  GraduateSchoolAcademicFinalApproval,
  GraduateSchoolCorrectionCycleOperations,
  GraduateSchoolPostDefenseCorrectionClearance,
} from './components/GraduateSchoolCorrections';
export { GraduateSchoolDashboard } from './components/GraduateSchoolDashboard';
export { GraduateSchoolDefensesQueue } from './components/GraduateSchoolDefensesQueue';
export {
  GraduateSchoolExternalDispatch,
  GraduateSchoolExternalDispatchDetail,
  GraduateSchoolExternalReportProcessing,
} from './components/GraduateSchoolExternalDispatch';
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
  GraduateSchoolExternalIdentity,
  GraduateSchoolExternalInvitationRecovery,
  GraduateSchoolExternalInvitations,
} from './components/GraduateSchoolExternalExaminer';
export type { StudentListItem, StudentProfileView } from './api/studentsApi';
