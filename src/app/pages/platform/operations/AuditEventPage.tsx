import { useRouteParam } from '@/app/router/useRouteParam';
import { AuditEventScreen } from '@/features/platform/operations';
import { OPERATIONS_LINKS } from './links';

export default function AuditEventPage() {
  const eventId = useRouteParam('eventId');
  return <AuditEventScreen eventId={eventId} links={OPERATIONS_LINKS} />;
}
