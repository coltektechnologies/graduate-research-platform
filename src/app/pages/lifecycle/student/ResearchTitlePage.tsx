import { useRouteParam } from '@/app/router/useRouteParam';
import { CaseTitleScreen } from '@/features/lifecycle/students';
import { STUDENT_LINKS } from './links';

export default function ResearchTitlePage() {
  const caseId = useRouteParam('caseId');
  return <CaseTitleScreen caseId={caseId} links={STUDENT_LINKS} />;
}
