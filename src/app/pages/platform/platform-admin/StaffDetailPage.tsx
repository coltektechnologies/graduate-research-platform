import { useRouteParam } from '@/app/router/useRouteParam';
import { StaffDetailScreen } from '@/features/platform/platform-admin';
import { PLATFORM_ADMIN_LINKS } from './links';

export default function StaffDetailPage() {
  const staffId = useRouteParam('staffId');
  return <StaffDetailScreen staffId={staffId} links={PLATFORM_ADMIN_LINKS} />;
}
