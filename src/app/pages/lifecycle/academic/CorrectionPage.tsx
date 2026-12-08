import { useRouteParam } from '@/app/router/useRouteParam';
import { CorrectionVerificationScreen } from '@/features/lifecycle/academic-workspace';
import { ACADEMIC_LINKS } from './links';

export default function CorrectionPage() {
  const cycleId = useRouteParam('cycleId');
  return <CorrectionVerificationScreen cycleId={cycleId} links={ACADEMIC_LINKS} />;
}
