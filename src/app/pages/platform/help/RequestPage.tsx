import { useRouteParam } from '@/app/router/useRouteParam';
import { RequestScreen } from '@/features/platform/help-support';
import { useBackendErrors } from '@/app/router/routes/platform/useBackendErrors';
import { HELP_LINKS } from './links';

export default function RequestPage() {
  useBackendErrors();
  const requestId = useRouteParam('requestId');
  return <RequestScreen requestId={requestId} links={HELP_LINKS} />;
}
