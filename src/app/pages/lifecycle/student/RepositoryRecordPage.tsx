import { useRouteParam } from '@/app/router/useRouteParam';
import { RepositoryRecordScreen } from '@/features/lifecycle/repository';
import { STUDENT_REPOSITORY_LINKS } from './links';

export default function RepositoryRecordPage() {
  const recordId = useRouteParam('recordId');
  return <RepositoryRecordScreen recordId={recordId} links={STUDENT_REPOSITORY_LINKS} />;
}
