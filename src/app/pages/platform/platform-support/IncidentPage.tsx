import { useRouteParam } from '@/app/router/useRouteParam';
import { IncidentScreen } from '@/features/platform/platform-support';
import { PLATFORM_SUPPORT_LINKS } from './links';

export default function IncidentPage() {
  const incidentId = useRouteParam('incidentId');
  return <IncidentScreen incidentId={incidentId} links={PLATFORM_SUPPORT_LINKS} />;
}
