import { useRouteParam } from '@/app/router/useRouteParam';
import { RequestScreen } from '@/features/platform/help-support';
import { HELP_LINKS } from './links';

export default function RequestPage() {
  const requestId = useRouteParam('requestId');
  return <RequestScreen requestId={requestId} links={HELP_LINKS} />;
}
