import { useRouteParam } from '@/app/router/useRouteParam';
import { AuditEventScreen } from '@/features/platform/platform-admin';
import { PLATFORM_ADMIN_LINKS } from './links';

export default function AuditEventPage() {
  const eventId = useRouteParam('eventId');
  return <AuditEventScreen eventId={eventId} links={PLATFORM_ADMIN_LINKS} />;
}
