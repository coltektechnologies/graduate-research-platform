import { useRouteParam } from '@/app/router/useRouteParam';
import { StudentReviewScreen } from '@/features/lifecycle/students';
import { STUDENT_LINKS } from './links';

export default function StudentReviewPage() {
  const reviewId = useRouteParam('reviewId');
  return <StudentReviewScreen reviewId={reviewId} links={STUDENT_LINKS} />;
}
