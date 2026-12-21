import { useRouteParam } from '@/app/router/useRouteParam';
import { ExternalContextScreen } from '@/features/lifecycle/academic-workspace';
import { ACADEMIC_LINKS } from './links';

export default function ExternalContextPage() {
  const caseId = useRouteParam('caseId');
  return <ExternalContextScreen caseId={caseId} links={ACADEMIC_LINKS} />;
}
