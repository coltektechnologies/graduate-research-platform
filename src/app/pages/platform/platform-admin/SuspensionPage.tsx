import { useRouteParam } from '@/app/router/useRouteParam';
import { SuspensionScreen } from '@/features/platform/platform-admin';
import { PLATFORM_ADMIN_LINKS } from './links';

export default function SuspensionPage() {
  const institutionId = useRouteParam('institutionId');
  return <SuspensionScreen institutionId={institutionId} links={PLATFORM_ADMIN_LINKS} />;
}
