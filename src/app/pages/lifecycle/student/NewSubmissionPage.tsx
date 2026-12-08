import { useRouteParam } from '@/app/router/useRouteParam';
import { NewSubmissionScreen } from '@/features/lifecycle/students';
import { STUDENT_LINKS } from './links';

export default function NewSubmissionPage() {
  const caseId = useRouteParam('caseId');
  return <NewSubmissionScreen caseId={caseId} links={STUDENT_LINKS} />;
}
