import { useRouteParam } from '@/app/router/useRouteParam';
import { SessionScreen } from '@/features/platform/platform-support';
import { PLATFORM_SUPPORT_LINKS } from './links';

export default function SessionPage() {
  const requestId = useRouteParam('requestId');
  return <SessionScreen requestId={requestId} links={PLATFORM_SUPPORT_LINKS} />;
}
