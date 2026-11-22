import { useRouteParam } from '@/app/router/useRouteParam';
import { ProgrammeScreen } from '@/features/platform/institution-admin';
import { INSTITUTION_ADMIN_LINKS } from './links';

export default function ProgrammePage() {
  const programmeId = useRouteParam('programmeId');
  return <ProgrammeScreen programmeId={programmeId} links={INSTITUTION_ADMIN_LINKS} />;
}
