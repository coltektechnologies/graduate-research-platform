import { StaffScreen } from '@/features/platform/platform-admin';
import { PLATFORM_ADMIN_LINKS } from './links';

export default function StaffPage() {
  return <StaffScreen links={PLATFORM_ADMIN_LINKS} />;
}
