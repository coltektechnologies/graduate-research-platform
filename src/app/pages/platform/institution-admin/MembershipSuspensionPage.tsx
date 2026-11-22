import { useRouteParam } from '@/app/router/useRouteParam';
import { MembershipSuspensionScreen } from '@/features/platform/institution-admin';
import { INSTITUTION_ADMIN_LINKS } from './links';

export default function MembershipSuspensionPage() {
  const membershipId = useRouteParam('membershipId');
  return <MembershipSuspensionScreen membershipId={membershipId} links={INSTITUTION_ADMIN_LINKS} />;
}
