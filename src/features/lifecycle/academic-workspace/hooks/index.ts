import { useQuery } from '@/shared/hooks/useQuery';
import { useCurrentUser } from '@/shared/hooks/useSession';
import {
  getAcademicCase,
  getAcademicDashboard,
  getClearance,
  getCorrection,
  getStudentCaseId,
  getThesisReview,
  getTitleReview,
  listAcademicCases,
  listWork,
  subscribeToAcademicWorkspace,
} from '@/features/lifecycle/academic-workspace/api/academicApi';

const subscribe = subscribeToAcademicWorkspace;

export const useAcademicDashboard = () => {
  const user = useCurrentUser();
  return useQuery(`academic:dashboard:${user.id}`, () => getAcademicDashboard(user), subscribe);
};

export const useAcademicCases = () => {
  const user = useCurrentUser();
  return useQuery(`academic:cases:${user.id}`, () => listAcademicCases(user), subscribe);
};

export const useAcademicWork = () => {
  const user = useCurrentUser();
  return useQuery(`academic:work:${user.id}`, () => listWork(user), subscribe);
};

export const useAcademicCase = (caseId: string) => {
  const user = useCurrentUser();
  return useQuery(`academic:case:${user.id}:${caseId}`, () => getAcademicCase(user, caseId), subscribe);
};

export const useStudentCaseId = (studentId: string) => {
  const user = useCurrentUser();
  return useQuery(`academic:student:${user.id}:${studentId}`, () => getStudentCaseId(user, studentId));
};

export const useThesisReview = (reviewId: string) => {
  const user = useCurrentUser();
  return useQuery(`academic:review:${user.id}:${reviewId}`, () => getThesisReview(user, reviewId), subscribe);
};

export const useTitleReview = (caseId: string) => {
  const user = useCurrentUser();
  return useQuery(`academic:title:${user.id}:${caseId}`, () => getTitleReview(user, caseId), subscribe);
};

export const useCorrection = (cycleId: string) => {
  const user = useCurrentUser();
  return useQuery(`academic:correction:${user.id}:${cycleId}`, () => getCorrection(user, cycleId), subscribe);
};

export const useClearance = (caseId: string) => {
  const user = useCurrentUser();
  return useQuery(`academic:clearance:${user.id}:${caseId}`, () => getClearance(user, caseId), subscribe);
};
