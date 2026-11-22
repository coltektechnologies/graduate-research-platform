import { useRouteParam } from '@/app/router/useRouteParam';
import { TicketDetailScreen } from '@/features/platform/platform-admin';
import { PLATFORM_ADMIN_LINKS } from './links';

export default function TicketDetailPage() {
  const ticketId = useRouteParam('ticketId');
  return <TicketDetailScreen ticketId={ticketId} links={PLATFORM_ADMIN_LINKS} />;
}
