import { useRouteParam } from '@/app/router/useRouteParam';
import { StaffRoleScreen } from '@/features/platform/platform-admin';
import { PLATFORM_ADMIN_LINKS } from './links';

export default function StaffRolePage() {
  const staffId = useRouteParam('staffId');
  return <StaffRoleScreen staffId={staffId} links={PLATFORM_ADMIN_LINKS} />;
}
