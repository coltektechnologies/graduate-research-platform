import { useRouteParam } from '@/app/router/useRouteParam';
import { PilotDetailScreen } from '@/features/platform/platform-admin';
import { PLATFORM_ADMIN_LINKS } from './links';

export default function PilotDetailPage() {
  const institutionId = useRouteParam('institutionId');
  return <PilotDetailScreen institutionId={institutionId} links={PLATFORM_ADMIN_LINKS} />;
}
