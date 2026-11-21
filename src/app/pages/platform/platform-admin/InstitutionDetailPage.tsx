import { useRouteParam } from '@/app/router/useRouteParam';
import { InstitutionDetailScreen } from '@/features/platform/platform-admin';
import { PLATFORM_ADMIN_LINKS } from './links';

export default function InstitutionDetailPage() {
  const institutionId = useRouteParam('institutionId');
  return <InstitutionDetailScreen institutionId={institutionId} links={PLATFORM_ADMIN_LINKS} />;
}
