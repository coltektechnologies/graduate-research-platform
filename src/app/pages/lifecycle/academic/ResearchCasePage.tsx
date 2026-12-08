import { useRouteParam } from '@/app/router/useRouteParam';
import { AcademicCaseScreen } from '@/features/lifecycle/academic-workspace';
import { ACADEMIC_LINKS } from './links';

export default function ResearchCasePage() {
  const caseId = useRouteParam('caseId');
  return <AcademicCaseScreen caseId={caseId} links={ACADEMIC_LINKS} />;
}
