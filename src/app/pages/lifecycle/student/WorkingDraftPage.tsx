import { useRouteParam } from '@/app/router/useRouteParam';
import { WorkingDraftScreen } from '@/features/lifecycle/students';
import { STUDENT_LINKS } from './links';

export default function WorkingDraftPage() {
  const caseId = useRouteParam('caseId');
  return <WorkingDraftScreen caseId={caseId} links={STUDENT_LINKS} />;
}
