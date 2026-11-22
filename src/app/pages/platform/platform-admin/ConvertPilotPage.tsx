import { useRouteParam } from '@/app/router/useRouteParam';
import { ConvertPilotScreen } from '@/features/platform/platform-admin';
import { PLATFORM_ADMIN_LINKS } from './links';

export default function ConvertPilotPage() {
  const institutionId = useRouteParam('institutionId');
  return <ConvertPilotScreen institutionId={institutionId} links={PLATFORM_ADMIN_LINKS} />;
}
