import { useQuery } from '@/shared/hooks/useQuery';
import { getDashboardCounts } from '../api/reportsApi';
import {
  browseAcademics,
  getAcademic,
  getAcademicAssignments,
  getCaseSummary,
  getCaseSupervisors,
  getSupervisorRequirements,
  listResearchCases,
  searchSupervisors,
  type CaseFilters,
} from '../api/casesApi';
import { useInstitutionId } from './useStudents';

/** Research cases the person may see, filtered on the server. */
export function useResearchCases(filters: CaseFilters) {
  const institutionId = useInstitutionId();
  return useQuery(`cases:${institutionId}:${JSON.stringify(filters)}`, () => listResearchCases(institutionId, filters));
}

/** Student name and programme for one case. */
export function useCaseSummary(caseId: string) {
  const institutionId = useInstitutionId();
  return useQuery(`case-summary:${institutionId}:${caseId}`, () => getCaseSummary(institutionId, caseId));
}

/** Current and past supervisors of a case. */
export function useCaseSupervisors(caseId: string) {
  const institutionId = useInstitutionId();
  return useQuery(`case-supervisors:${institutionId}:${caseId}`, () => getCaseSupervisors(institutionId, caseId));
}

/** Supervisor team rule for a case, with the case revision. */
export function useSupervisorRequirements(caseId: string) {
  const institutionId = useInstitutionId();
  return useQuery(`case-requirements:${institutionId}:${caseId}`, () => getSupervisorRequirements(institutionId, caseId));
}

/** Academics eligible to supervise. */
export function useSupervisorDirectory(search: string) {
  const institutionId = useInstitutionId();
  return useQuery(`supervisor-directory:${institutionId}:${search}`, () => searchSupervisors(institutionId, search));
}

/** Academic directory browse. */
export function useAcademics(filters: { q?: string; affiliation?: string }) {
  const institutionId = useInstitutionId();
  return useQuery(`academics:${institutionId}:${JSON.stringify(filters)}`, () =>
    browseAcademics(institutionId, { ...filters, eligibleOnly: false }),
  );
}

/** One academic with workload and assignments. */
export function useAcademicProfile(academicId: string) {
  const institutionId = useInstitutionId();
  return useQuery(`academic:${institutionId}:${academicId}`, async () => {
    const [academic, assignments] = await Promise.all([
      getAcademic(institutionId, academicId),
      getAcademicAssignments(institutionId, academicId).catch(() => []),
    ]);
    return { academic, assignments };
  });
}

/** Case counts by stage and attention for the dashboard. */
export function useDashboardCounts() {
  const institutionId = useInstitutionId();
  return useQuery(`dashboard-counts:${institutionId}`, () => getDashboardCounts(institutionId));
}
