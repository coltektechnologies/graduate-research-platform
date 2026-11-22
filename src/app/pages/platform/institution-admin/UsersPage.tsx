import { UsersScreen } from '@/features/platform/institution-admin';
import { INSTITUTION_ADMIN_LINKS } from './links';

export default function UsersPage() {
  return <UsersScreen links={INSTITUTION_ADMIN_LINKS} />;
}
