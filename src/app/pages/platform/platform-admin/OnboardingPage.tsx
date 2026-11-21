import { useRouteParam } from '@/app/router/useRouteParam';
import { OnboardingScreen } from '@/features/platform/platform-admin';
import { PLATFORM_ADMIN_LINKS } from './links';

export default function OnboardingPage() {
  const institutionId = useRouteParam('institutionId');
  return <OnboardingScreen institutionId={institutionId} links={PLATFORM_ADMIN_LINKS} />;
}
