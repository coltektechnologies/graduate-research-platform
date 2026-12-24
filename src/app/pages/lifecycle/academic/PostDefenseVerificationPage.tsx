import { useRouteParam } from '@/app/router/useRouteParam';
import { PostDefenseVerificationScreen } from '@/features/lifecycle/academic-workspace';

export default function PostDefenseVerificationPage() {
  const assignmentId = useRouteParam('assignmentId');
  return <PostDefenseVerificationScreen key={assignmentId} assignmentId={assignmentId} />;
}
