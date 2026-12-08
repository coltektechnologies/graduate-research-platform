import { useRouteParam } from '@/app/router/useRouteParam';
import { TitleReviewScreen } from '@/features/lifecycle/academic-workspace';
import { ACADEMIC_LINKS } from './links';

export default function TitleReviewPage() {
  const caseId = useRouteParam('caseId');
  return <TitleReviewScreen caseId={caseId} links={ACADEMIC_LINKS} />;
}
