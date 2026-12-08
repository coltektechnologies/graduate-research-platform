import { RepositorySearchScreen } from '@/features/lifecycle/repository';
import { ACADEMIC_REPOSITORY_LINKS } from './links';

export default function RepositoryPage() {
  return <RepositorySearchScreen links={ACADEMIC_REPOSITORY_LINKS} />;
}
