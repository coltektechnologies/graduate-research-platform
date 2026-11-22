import { PATHS } from '@/app/router/paths';
import { SecurityScreen } from '@/features/platform/account';

export default function SecurityPage() {
  return <SecurityScreen links={{ signOut: PATHS.account.signOut }} />;
}
