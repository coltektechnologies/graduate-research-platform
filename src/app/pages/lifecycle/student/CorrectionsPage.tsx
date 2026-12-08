import { useRouteParam } from '@/app/router/useRouteParam';
import { CorrectionsScreen } from '@/features/lifecycle/students';
import { STUDENT_LINKS } from './links';

export default function CorrectionsPage() {
  const caseId = useRouteParam('caseId');
  return <CorrectionsScreen caseId={caseId} links={STUDENT_LINKS} />;
}
