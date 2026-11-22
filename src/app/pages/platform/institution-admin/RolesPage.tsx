import { useRouteParam } from '@/app/router/useRouteParam';
import { RolesScreen } from '@/features/platform/institution-admin';
import { INSTITUTION_ADMIN_LINKS } from './links';

export default function RolesPage() {
  const membershipId = useRouteParam('membershipId');
  return <RolesScreen membershipId={membershipId} links={INSTITUTION_ADMIN_LINKS} />;
}
