import { useRouteParam } from '@/app/router/useRouteParam';
import { StaffSuspensionScreen } from '@/features/platform/platform-admin';
import { PLATFORM_ADMIN_LINKS } from './links';

export default function StaffSuspensionPage() {
  const staffId = useRouteParam('staffId');
  return <StaffSuspensionScreen staffId={staffId} links={PLATFORM_ADMIN_LINKS} />;
}
