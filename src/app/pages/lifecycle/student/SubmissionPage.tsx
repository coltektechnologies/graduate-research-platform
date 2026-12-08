import { useRouteParam } from '@/app/router/useRouteParam';
import { SubmissionDetailScreen } from '@/features/lifecycle/students';
import { STUDENT_LINKS } from './links';

export default function SubmissionPage() {
  const caseId = useRouteParam('caseId');
  const submissionId = useRouteParam('submissionId');
  return <SubmissionDetailScreen caseId={caseId} submissionId={submissionId} links={STUDENT_LINKS} />;
}
