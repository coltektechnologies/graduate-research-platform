import { HealthScreen } from '@/features/platform/platform-support';
import { PLATFORM_SUPPORT_LINKS } from './links';

export default function HealthPage() {
  return <HealthScreen links={PLATFORM_SUPPORT_LINKS} />;
}
