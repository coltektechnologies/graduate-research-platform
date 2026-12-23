import { PATHS } from '@/app/router/paths';
import { SecurityScreen } from '@/features/platform/account';
import { useBackendErrors } from '@/app/router/routes/platform/useBackendErrors';

export default function SecurityPage() {
  useBackendErrors();
  return <SecurityScreen links={{ signOut: PATHS.account.signOut }} />;
}
