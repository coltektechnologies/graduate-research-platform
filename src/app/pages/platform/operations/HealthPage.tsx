import { HealthScreen } from '@/features/platform/operations';
import { OPERATIONS_LINKS } from './links';

export default function HealthPage() {
  return <HealthScreen links={OPERATIONS_LINKS} />;
}
