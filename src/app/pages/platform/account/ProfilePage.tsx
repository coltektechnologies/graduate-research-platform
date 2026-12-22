import { PATHS } from '@/app/router/paths';
import { ProfileScreen } from '@/features/platform/account';
import { useBackendErrors } from '@/app/router/routes/platform/useBackendErrors';

export default function ProfilePage() {
  useBackendErrors();
  return <ProfileScreen links={{ changeRequest: PATHS.account.officialChange }} />;
}
