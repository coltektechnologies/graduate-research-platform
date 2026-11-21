import { useRouteParam } from '@/app/router/useRouteParam';
import { ClosureScreen } from '@/features/platform/platform-admin';
import { PLATFORM_ADMIN_LINKS } from './links';

export default function ClosurePage() {
  const institutionId = useRouteParam('institutionId');
  return <ClosureScreen institutionId={institutionId} links={PLATFORM_ADMIN_LINKS} />;
}
