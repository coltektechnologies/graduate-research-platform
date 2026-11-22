import { PATHS } from '@/app/router/paths';
import { ProfileScreen } from '@/features/platform/account';

export default function ProfilePage() {
  return <ProfileScreen links={{ changeRequest: PATHS.account.officialChange }} />;
}
