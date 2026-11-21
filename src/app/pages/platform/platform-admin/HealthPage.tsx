import { HealthScreen } from '@/features/platform/platform-admin';
import { PLATFORM_ADMIN_LINKS } from './links';

export default function HealthPage() {
  return <HealthScreen links={PLATFORM_ADMIN_LINKS} />;
}
