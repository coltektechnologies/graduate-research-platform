import { useRouteParam } from '@/app/router/useRouteParam';
import { MembershipScreen } from '@/features/platform/institution-admin';
import { INSTITUTION_ADMIN_LINKS } from './links';

export default function MembershipPage() {
  const membershipId = useRouteParam('membershipId');
  return <MembershipScreen membershipId={membershipId} links={INSTITUTION_ADMIN_LINKS} />;
}
