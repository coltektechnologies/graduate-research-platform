import type { RouteObject } from 'react-router-dom';
import { PATHS } from '@/app/router/paths';
import type { ReservedPage } from '../moduleRoutes';
import { platformPage, roleArea } from '../platform/helpers';

const P = PATHS.graduateSchool;

/** Graduate School workspace (Figma 08, 10, 11). Owner: Developer C. Register each page here as it is built. */
const pages: RouteObject[] = [
  platformPage(P.dashboard, 'Graduate School', () => import('@/app/pages/examination/graduate-school/DashboardPage')),
];

/** Screens outside the menu. Each shows "not built yet" until it is added to `pages`. */
const reserved: ReservedPage[] = [
  [P.student, 'Student'],
  [P.researchCase, 'Research case'],
  [P.supervisor, 'Supervisor'],
  [P.scheduleDefense, 'Schedule defense'],
  [P.defense, 'Defense'],
  [P.defenseMinutes, 'Defense minutes'],
  [P.defenseVerdict, 'Defense verdict'],
  [P.corrections, 'Corrections'],
  [P.record, 'Repository record'],
  [P.publish, 'Publish record'],
  [P.intake, 'Intake'],
  [P.vetting, 'Vetting'],
  [P.vettingCase, 'Vetting checklist'],
  [P.examiners, 'Examiner approvals'],
  [P.examinerNomination, 'Examiner nomination'],
  [P.finalApproval, 'Academic final approval'],
  [P.graduation, 'Graduation recording'],
  [P.closure, 'Case closure'],
];

export const graduateSchoolRoutes: RouteObject = roleArea('GRADUATE_SCHOOL_OFFICER', pages, reserved, 'examination');
