import { useRouteParam } from '@/app/router/useRouteParam';
import { DefenseScreen } from '@/features/lifecycle/students';
import { STUDENT_LINKS } from './links';

export default function DefensePage() {
  const caseId = useRouteParam('caseId');
  return <DefenseScreen caseId={caseId} links={STUDENT_LINKS} />;
}
