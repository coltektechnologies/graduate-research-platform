import { useQuery } from '@/shared/hooks/useQuery';
import { useCurrentUser } from '@/shared/hooks/useSession';
import { getAcademicStructure } from '../api/structureApi';
import { getStudentProfile, listEnrolmentsWithoutCase, listStudents, type StudentFilters } from '../api/studentsApi';

/** The institution of the open workspace. Graduate School screens always have one. */
export const useInstitutionId = (): string => useCurrentUser().institutionId ?? '';

/** Students the person may see, filtered on the server. */
export function useStudents(filters: StudentFilters) {
  const institutionId = useInstitutionId();
  return useQuery(`students:${institutionId}:${JSON.stringify(filters)}`, () => listStudents(institutionId, filters));
}

/** One student profile with enrolments and research cases. Resolves to null without an id. */
export function useStudentProfile(studentId: string | undefined) {
  const institutionId = useInstitutionId();
  return useQuery(`student:${institutionId}:${studentId ?? ''}`, () =>
    studentId ? getStudentProfile(institutionId, studentId) : Promise.resolve(null),
  );
}

/** Active enrolments that do not have a research case yet. */
export function useEnrolmentsWithoutCase() {
  const institutionId = useInstitutionId();
  return useQuery(`enrolments-without-case:${institutionId}`, () => listEnrolmentsWithoutCase(institutionId));
}

/** Programmes, departments and schools within the person's scope. */
export function useAcademicStructure() {
  const institutionId = useInstitutionId();
  return useQuery(`structure:${institutionId}`, () => getAcademicStructure(institutionId));
}
