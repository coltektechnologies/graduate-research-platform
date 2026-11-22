import { useRouteParam } from '@/app/router/useRouteParam';
import { RequestAccessScreen } from '@/features/platform/platform-support';
import { PLATFORM_SUPPORT_LINKS } from './links';

export default function RequestAccessPage() {
  const ticketId = useRouteParam('ticketId');
  return <RequestAccessScreen ticketId={ticketId} links={PLATFORM_SUPPORT_LINKS} />;
}
