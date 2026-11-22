import { useRouteParam } from '@/app/router/useRouteParam';
import { ProfileChangeScreen } from '@/features/platform/institution-admin';
import { INSTITUTION_ADMIN_LINKS } from './links';

export default function ProfileChangePage() {
  const requestId = useRouteParam('requestId');
  return <ProfileChangeScreen requestId={requestId} links={INSTITUTION_ADMIN_LINKS} />;
}
