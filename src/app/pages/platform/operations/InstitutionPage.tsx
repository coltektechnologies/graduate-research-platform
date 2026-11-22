import { useRouteParam } from '@/app/router/useRouteParam';
import { InstitutionScreen } from '@/features/platform/operations';
import { OPERATIONS_LINKS } from './links';

export default function InstitutionPage() {
  const institutionId = useRouteParam('institutionId');
  return <InstitutionScreen institutionId={institutionId} links={OPERATIONS_LINKS} />;
}
