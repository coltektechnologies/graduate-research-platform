import { DashboardScreen } from '@/features/platform/platform-admin';
import { PLATFORM_ADMIN_LINKS } from './links';

export default function DashboardPage() {
  return <DashboardScreen links={PLATFORM_ADMIN_LINKS} />;
}
