import { useRouteParam } from '@/app/router/useRouteParam';
import { AuditEventScreen } from '@/features/platform/platform-support';
import { PLATFORM_SUPPORT_LINKS } from './links';

export default function AuditEventPage() {
  const eventId = useRouteParam('eventId');
  return <AuditEventScreen eventId={eventId} links={PLATFORM_SUPPORT_LINKS} />;
}
