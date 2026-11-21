import { SettingsScreen } from '@/features/platform/platform-admin';
import { PLATFORM_ADMIN_LINKS } from './links';

export default function SettingsPage() {
  return <SettingsScreen links={PLATFORM_ADMIN_LINKS} />;
}
