import { RepositorySearchScreen } from '@/features/lifecycle/repository';
import { STUDENT_REPOSITORY_LINKS } from './links';

export default function RepositoryPage() {
  return <RepositorySearchScreen links={STUDENT_REPOSITORY_LINKS} />;
}
