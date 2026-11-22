import { useRouteParam } from '@/app/router/useRouteParam';
import { LifecycleHistoryScreen } from '@/features/platform/platform-admin';
import { PLATFORM_ADMIN_LINKS } from './links';

export default function LifecycleHistoryPage() {
  const institutionId = useRouteParam('institutionId');
  return <LifecycleHistoryScreen institutionId={institutionId} links={PLATFORM_ADMIN_LINKS} />;
}
