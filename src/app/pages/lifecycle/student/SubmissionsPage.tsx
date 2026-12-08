import { useRouteParam } from '@/app/router/useRouteParam';
import { SubmissionsScreen } from '@/features/lifecycle/students';
import { STUDENT_LINKS } from './links';

export default function SubmissionsPage() {
  const caseId = useRouteParam('caseId');
  return <SubmissionsScreen caseId={caseId} links={STUDENT_LINKS} />;
}
