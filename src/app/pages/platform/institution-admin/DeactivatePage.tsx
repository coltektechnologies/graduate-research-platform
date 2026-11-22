import { useRouteParam } from '@/app/router/useRouteParam';
import { DeactivateScreen } from '@/features/platform/institution-admin';
import { INSTITUTION_ADMIN_LINKS } from './links';

export default function DeactivatePage() {
  const membershipId = useRouteParam('membershipId');
  return <DeactivateScreen membershipId={membershipId} links={INSTITUTION_ADMIN_LINKS} />;
}
