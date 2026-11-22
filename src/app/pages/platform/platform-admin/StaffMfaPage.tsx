import { useRouteParam } from '@/app/router/useRouteParam';
import { StaffMfaScreen } from '@/features/platform/platform-admin';
import { PLATFORM_ADMIN_LINKS } from './links';

export default function StaffMfaPage() {
  const staffId = useRouteParam('staffId');
  return <StaffMfaScreen staffId={staffId} links={PLATFORM_ADMIN_LINKS} />;
}
