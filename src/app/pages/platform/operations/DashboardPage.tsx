import { DashboardScreen } from '@/features/platform/operations';
import { OPERATIONS_LINKS } from './links';

export default function DashboardPage() {
  return <DashboardScreen links={OPERATIONS_LINKS} />;
}
