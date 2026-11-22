import { APP } from './base';

const GRADUATE_SCHOOL = `${APP}/graduate-school`;

/**
 * Graduate School workspace (Figma 08, 10, 11). Owner: Developer C.
 * Every address in this workspace. Use with buildPath() for the :param parts.
 */
export const GRADUATE_SCHOOL_PATHS = {
  dashboard: GRADUATE_SCHOOL,
  students: `${GRADUATE_SCHOOL}/students`,
  student: `${GRADUATE_SCHOOL}/students/:studentId`,
  researchCases: `${GRADUATE_SCHOOL}/cases`,
  researchCase: `${GRADUATE_SCHOOL}/cases/:caseId`,
  supervisors: `${GRADUATE_SCHOOL}/supervisors`,
  supervisor: `${GRADUATE_SCHOOL}/supervisors/:supervisorId`,
  defenses: `${GRADUATE_SCHOOL}/defenses`,
  scheduleDefense: `${GRADUATE_SCHOOL}/defenses/new`,
  defense: `${GRADUATE_SCHOOL}/defenses/:defenseId`,
  defenseMinutes: `${GRADUATE_SCHOOL}/defenses/:defenseId/minutes`,
  defenseVerdict: `${GRADUATE_SCHOOL}/defenses/:defenseId/verdict`,
  corrections: `${GRADUATE_SCHOOL}/defenses/:defenseId/corrections`,
  repository: `${GRADUATE_SCHOOL}/repository`,
  record: `${GRADUATE_SCHOOL}/repository/:recordId`,
  publish: `${GRADUATE_SCHOOL}/repository/:recordId/publish`,
  administration: `${GRADUATE_SCHOOL}/administration`,
  intake: `${GRADUATE_SCHOOL}/administration/intake`,
  vetting: `${GRADUATE_SCHOOL}/administration/vetting`,
  vettingCase: `${GRADUATE_SCHOOL}/administration/vetting/:caseId`,
  examiners: `${GRADUATE_SCHOOL}/administration/examiners`,
  examinerNomination: `${GRADUATE_SCHOOL}/administration/examiners/:nominationId`,
  finalApproval: `${GRADUATE_SCHOOL}/administration/final-approval`,
  graduation: `${GRADUATE_SCHOOL}/administration/graduation`,
  closure: `${GRADUATE_SCHOOL}/administration/closure`,
} as const;
