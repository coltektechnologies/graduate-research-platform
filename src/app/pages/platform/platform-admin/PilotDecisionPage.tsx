import { useRouteParam } from '@/app/router/useRouteParam';
import { PilotDecisionScreen } from '@/features/platform/platform-admin';
import { PLATFORM_ADMIN_LINKS } from './links';

export default function PilotDecisionPage() {
  const institutionId = useRouteParam('institutionId');
  return <PilotDecisionScreen institutionId={institutionId} links={PLATFORM_ADMIN_LINKS} />;
}
