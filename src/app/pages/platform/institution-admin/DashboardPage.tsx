import { DashboardScreen } from '@/features/platform/institution-admin';
import { INSTITUTION_ADMIN_LINKS } from './links';

export default function DashboardPage() {
  return <DashboardScreen links={INSTITUTION_ADMIN_LINKS} />;
}
