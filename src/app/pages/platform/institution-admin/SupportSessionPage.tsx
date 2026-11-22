import { useRouteParam } from '@/app/router/useRouteParam';
import { SupportSessionScreen } from '@/features/platform/institution-admin';
import { INSTITUTION_ADMIN_LINKS } from './links';

export default function SupportSessionPage() {
  const requestId = useRouteParam('requestId');
  return <SupportSessionScreen requestId={requestId} links={INSTITUTION_ADMIN_LINKS} />;
}
