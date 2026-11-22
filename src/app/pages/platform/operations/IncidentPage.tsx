import { useRouteParam } from '@/app/router/useRouteParam';
import { IncidentScreen } from '@/features/platform/operations';
import { OPERATIONS_LINKS } from './links';

export default function IncidentPage() {
  const incidentId = useRouteParam('incidentId');
  return <IncidentScreen incidentId={incidentId} links={OPERATIONS_LINKS} />;
}
