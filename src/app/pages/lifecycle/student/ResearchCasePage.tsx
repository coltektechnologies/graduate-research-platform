import { useRouteParam } from '@/app/router/useRouteParam';
import { CaseOverviewScreen } from '@/features/lifecycle/students';
import { STUDENT_LINKS } from './links';

export default function ResearchCasePage() {
  const caseId = useRouteParam('caseId');
  return <CaseOverviewScreen caseId={caseId} links={STUDENT_LINKS} />;
}
