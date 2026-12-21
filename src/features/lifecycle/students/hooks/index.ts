import { useQuery } from '@/shared/hooks/useQuery';
import { useCurrentUser } from '@/shared/hooks/useSession';
import { getMyCase, getMyReview, listMyCases, listMyReviews, listVisibleResearchCases, subscribeToStudentWorkspace } from '@/features/lifecycle/students/api/studentApi';

export const useMyCases = () => {
  const user = useCurrentUser();
  return useQuery(`student:cases:${user.id}`, () => listMyCases(user), subscribeToStudentWorkspace);
};

export const useVisibleResearchCases = () => {
  const user = useCurrentUser();
  return useQuery(`student:visible-cases:${user.id}`, () => listVisibleResearchCases(user), subscribeToStudentWorkspace);
};

export const useMyCase = (caseId: string) => {
  const user = useCurrentUser();
  return useQuery(`student:case:${user.id}:${caseId}`, () => getMyCase(user, caseId), subscribeToStudentWorkspace);
};

export const useMyReviews = () => {
  const user = useCurrentUser();
  return useQuery(`student:reviews:${user.id}`, () => listMyReviews(user), subscribeToStudentWorkspace);
};

export const useMyReview = (reviewId: string) => {
  const user = useCurrentUser();
  return useQuery(`student:review:${user.id}:${reviewId}`, () => getMyReview(user, reviewId), subscribeToStudentWorkspace);
};
