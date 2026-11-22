import { useRouteParam } from '@/app/router/useRouteParam';
import { AuditEventScreen } from '@/features/platform/institution-admin';
import { INSTITUTION_ADMIN_LINKS } from './links';

export default function AuditEventPage() {
  const eventId = useRouteParam('eventId');
  return <AuditEventScreen eventId={eventId} links={INSTITUTION_ADMIN_LINKS} />;
}
