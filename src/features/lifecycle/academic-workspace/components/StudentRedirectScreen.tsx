import { Navigate } from 'react-router-dom';
import { QueryView, SkeletonDetail } from '@/shared/components/ui';
import { useStudentCaseId } from '@/features/lifecycle/academic-workspace/hooks';
import type { LinksProps } from '@/features/lifecycle/academic-workspace/types';

export interface StudentRedirectScreenProps extends LinksProps {
  studentId: string;
}

/** A student link opens that student's active research case. */
export function StudentRedirectScreen({ studentId, links }: StudentRedirectScreenProps) {
  const query = useStudentCaseId(studentId);
  return (
    <QueryView query={query} loading={<SkeletonDetail />}>
      {(caseId) => <Navigate to={links.case(studentId, caseId)} replace />}
    </QueryView>
  );
}
