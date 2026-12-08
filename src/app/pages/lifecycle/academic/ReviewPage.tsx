import { useRouteParam } from '@/app/router/useRouteParam';
import { ReviewWorkspaceScreen } from '@/features/lifecycle/academic-workspace';
import { ACADEMIC_LINKS } from './links';

export default function ReviewPage() {
  const reviewId = useRouteParam('reviewId');
  return <ReviewWorkspaceScreen reviewId={reviewId} links={ACADEMIC_LINKS} />;
}
