import { DashboardScreen } from '@/features/platform/platform-support';
import { PLATFORM_SUPPORT_LINKS } from './links';

export default function DashboardPage() {
  return <DashboardScreen links={PLATFORM_SUPPORT_LINKS} />;
}
