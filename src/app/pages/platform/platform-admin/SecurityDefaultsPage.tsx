import { SecurityDefaultsScreen } from '@/features/platform/platform-admin';
import { PLATFORM_ADMIN_LINKS } from './links';

export default function SecurityDefaultsPage() {
  return <SecurityDefaultsScreen links={PLATFORM_ADMIN_LINKS} />;
}
