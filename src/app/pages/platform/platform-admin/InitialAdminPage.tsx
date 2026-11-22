import { useRouteParam } from '@/app/router/useRouteParam';
import { InitialAdminScreen } from '@/features/platform/platform-admin';
import { PLATFORM_ADMIN_LINKS } from './links';

export default function InitialAdminPage() {
  const institutionId = useRouteParam('institutionId');
  return <InitialAdminScreen institutionId={institutionId} links={PLATFORM_ADMIN_LINKS} />;
}
