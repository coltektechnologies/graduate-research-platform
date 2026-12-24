import type { RouteObject } from 'react-router-dom';
import { PATHS } from '@/app/router/paths';
import type { ReservedPage } from '../moduleRoutes';
import { platformPage, roleArea } from '../platform/helpers';

const P = PATHS.graduateSchool;

/** Graduate School workspace (Figma 08, 10, 11). Owner: Developer C. Register each page here as it is built. */
const pages: RouteObject[] = [
  platformPage(P.dashboard, 'Graduate School', () => import('@/app/pages/examination/graduate-school/DashboardPage')),
  platformPage(P.administration, 'Administration', () => import('@/app/pages/examination/graduate-school/AdministrationPage')),
  platformPage(P.reporting, 'Operational reports', () => import('@/app/pages/examination/graduate-school/ReportsPage')),
  platformPage(P.escalations, 'Deadlines & escalations', () => import('@/app/pages/examination/graduate-school/EscalationsPage')),
  platformPage(P.exports, 'Operational exports', () => import('@/app/pages/examination/graduate-school/ExportsPage')),
  platformPage(P.intake, 'Student intake', () => import('@/app/pages/lifecycle/AddEnrolmentPage')),
  platformPage(P.vetting, 'Submission vetting', () => import('@/app/pages/examination/graduate-school/SubmissionValidationPage')),
  platformPage(P.vettingCase, 'Submission vetting', () => import('@/app/pages/examination/graduate-school/SubmissionValidationDetailPage')),
  platformPage(P.examiners, 'Examiner approvals', () => import('@/app/pages/examination/graduate-school/ExternalInvitationsPage')),
  platformPage(P.externalInvitations, 'External invitation tracking', () => import('@/app/pages/examination/graduate-school/ExternalInvitationsPage')),
  platformPage(P.externalInvitationRecovery, 'Recover external assignment', () => import('@/app/pages/examination/graduate-school/ExternalInvitationRecoveryPage')),
  platformPage(P.examinerNomination, 'Nominate examiner', () => import('@/app/pages/examination/graduate-school/AssignExternalExaminerPage')),
  platformPage(P.finalApprovals, 'Final approval', () => import('@/app/pages/examination/graduate-school/FinalApprovalQueuePage')),
  platformPage(P.finalApproval, 'Academic final approval', () => import('@/app/pages/lifecycle/FinalApprovalPage')),
  platformPage(P.students, 'Students', () => import('@/app/pages/lifecycle/StudentsPage')),
  platformPage(P.student, 'Student', () => import('@/app/pages/lifecycle/StudentProfilePage')),
  platformPage(P.studentEnrolment, 'Add enrolment', () => import('@/app/pages/lifecycle/AddEnrolmentPage')),
  platformPage(P.researchCases, 'Research cases', () => import('@/app/pages/lifecycle/ResearchCasesPage')),
  platformPage(P.activateResearchCase, 'Activate research case', () => import('@/app/pages/lifecycle/ActivateResearchCasePage')),
  platformPage(P.researchCase, 'Research case', () => import('@/app/pages/examination/graduate-school/ResearchCasePage')),
  platformPage(P.supervisors, 'Supervisors & externals', () => import('@/app/pages/lifecycle/SupervisorsPage')),
  platformPage(P.supervisor, 'Academic profile & workload', () => import('@/app/pages/lifecycle/SupervisorProfilePage')),
  platformPage(P.assignSupervisors, 'Assign internal supervisors', () => import('@/app/pages/lifecycle/AssignSupervisorsPage')),
  platformPage(P.reassignSupervisor, 'Reassign internal supervisor', () => import('@/app/pages/lifecycle/ReassignSupervisorPage')),
  platformPage(P.correctionCycles, 'Correction cycles', () => import('@/app/pages/examination/graduate-school/CorrectionCyclesPage')),
  platformPage(P.correctionCycle, 'Correction cycle operations', () => import('@/app/pages/lifecycle/CorrectionCyclePage')),
  platformPage(P.correctionClearance, 'Post-defense correction clearance', () => import('@/app/pages/lifecycle/CorrectionClearancePage')),
  platformPage(P.corrections, 'Post-defense corrections', () => import('@/app/pages/examination/graduate-school/PostDefenseCorrectionsPage')),
  platformPage(P.postDefenseCorrections, 'Post-defense corrections', () => import('@/app/pages/examination/graduate-school/PostDefenseCorrectionsPage')),
  platformPage(P.postDefenseCorrection, 'Post-defense corrections', () => import('@/app/pages/examination/graduate-school/PostDefenseCorrectionPage')),
  platformPage(P.externalDispatch, 'External dispatch queue', () => import('@/app/pages/examination/graduate-school/ExternalDispatchPage')),
  platformPage(P.externalDispatchDetail, 'External dispatch detail', () => import('@/app/pages/examination/graduate-school/ExternalDispatchDetailPage')),
  platformPage(P.externalReport, 'Process external report', () => import('@/app/pages/examination/graduate-school/ExternalReportPage')),
  platformPage(P.externalIdentity, 'Resolve external identity', () => import('@/app/pages/examination/graduate-school/ExternalIdentityPage')),
  platformPage(P.defenseSessions, 'Defense sessions', () => import('@/app/pages/examination/graduate-school/DefenseSessionsPage')),
  platformPage(P.defenses, 'Defenses', () => import('@/app/pages/examination/graduate-school/DefensesQueuePage')),
  platformPage(P.scheduleDefense, 'Create defense session', () => import('@/app/pages/examination/graduate-school/DefenseSessionCreatePage')),
  platformPage(P.defense, 'Defense session', () => import('@/app/pages/examination/graduate-school/DefenseSessionPage')),
  platformPage(P.defenseActions, 'Defense session actions', () => import('@/app/pages/examination/graduate-school/DefenseSessionRedirectPage')),
  platformPage(P.defenseOutcome, 'Defense attempt & outcome', () => import('@/app/pages/examination/graduate-school/DefenseAttemptPage')),
  platformPage(P.defenseReschedule, 'Reschedule defense', () => import('@/app/pages/examination/graduate-school/DefenseSessionRedirectPage')),
  platformPage(P.defenseRedefense, 'Create re-defense attempt', () => import('@/app/pages/examination/graduate-school/DefenseSessionRedirectPage')),
  platformPage(P.repository, 'Repository', () => import('@/app/pages/examination/RepositoryProcessingPage')),
  platformPage(P.record, 'Repository record', () => import('@/app/pages/examination/RepositoryRecordProcessingPage')),
  platformPage(P.publish, 'Publish repository record', () => import('@/app/pages/examination/RepositoryRecordProcessingPage')),
  platformPage(P.graduation, 'Graduation queue', () => import('@/app/pages/examination/graduate-school/GraduationPage')),
];

/** Screens outside the menu. Each shows "not built yet" until it is added to `pages`. */
const reserved: ReservedPage[] = [
  [P.defenseMinutes, 'Defense minutes'],
  [P.defenseVerdict, 'Defense verdict'],
  [P.closure, 'Case closure'],
];

export const graduateSchoolRoutes: RouteObject = roleArea('GRADUATE_SCHOOL_OFFICER', pages, reserved, 'examination');
