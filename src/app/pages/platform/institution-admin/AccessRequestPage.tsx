import { useRouteParam } from '@/app/router/useRouteParam';
import { AccessRequestScreen } from '@/features/platform/institution-admin';
import { INSTITUTION_ADMIN_LINKS } from './links';

export default function AccessRequestPage() {
  const requestId = useRouteParam('requestId');
  return <AccessRequestScreen requestId={requestId} links={INSTITUTION_ADMIN_LINKS} />;
}
