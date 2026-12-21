import { useRouteParam } from '@/app/router/useRouteParam';
import { ClearanceScreen } from '@/features/lifecycle/academic-workspace';
import { ACADEMIC_LINKS } from './links';

export default function ClearancePage() {
  const caseId = useRouteParam('caseId');
  return <ClearanceScreen caseId={caseId} links={ACADEMIC_LINKS} />;
}
