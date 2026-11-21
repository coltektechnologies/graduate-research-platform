import { PATHS } from '@/app/router/paths';
import { ExpiredInvitationScreen } from '@/features/platform/auth';

export default function ExpiredInvitationPage() {
  return <ExpiredInvitationScreen links={{ signIn: PATHS.auth.signIn, help: PATHS.website.contact }} />;
}
