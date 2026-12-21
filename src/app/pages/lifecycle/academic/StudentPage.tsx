import { useRouteParam } from '@/app/router/useRouteParam';
import { StudentRedirectScreen } from '@/features/lifecycle/academic-workspace';
import { ACADEMIC_LINKS } from './links';

export default function StudentPage() {
  const studentId = useRouteParam('studentId');
  return <StudentRedirectScreen studentId={studentId} links={ACADEMIC_LINKS} />;
}
