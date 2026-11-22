import { useRouteParam } from '@/app/router/useRouteParam';
import { IncidentScreen } from '@/features/platform/platform-admin';
import { PLATFORM_ADMIN_LINKS } from './links';

export default function IncidentPage() {
  const incidentId = useRouteParam('incidentId');
  return <IncidentScreen incidentId={incidentId} links={PLATFORM_ADMIN_LINKS} />;
}
