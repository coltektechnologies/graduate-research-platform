import { useRouteParam } from '@/app/router/useRouteParam';
import { TicketScreen } from '@/features/platform/institution-admin';
import { INSTITUTION_ADMIN_LINKS } from './links';

export default function TicketPage() {
  const ticketId = useRouteParam('ticketId');
  return <TicketScreen ticketId={ticketId} links={INSTITUTION_ADMIN_LINKS} />;
}
