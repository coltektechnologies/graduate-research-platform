import { useRouteParam } from '@/app/router/useRouteParam';
import { AccessStatusScreen } from '@/features/platform/platform-support';
import { PLATFORM_SUPPORT_LINKS } from './links';

export default function AccessStatusPage() {
  const requestId = useRouteParam('requestId');
  return <AccessStatusScreen requestId={requestId} links={PLATFORM_SUPPORT_LINKS} />;
}
