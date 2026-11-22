import { useRouteParam } from '@/app/router/useRouteParam';
import { TicketScreen } from '@/features/platform/platform-support';
import { PLATFORM_SUPPORT_LINKS } from './links';

export default function TicketPage() {
  const ticketId = useRouteParam('ticketId');
  return <TicketScreen ticketId={ticketId} links={PLATFORM_SUPPORT_LINKS} />;
}
