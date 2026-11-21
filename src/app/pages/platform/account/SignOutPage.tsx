import { useNavigate } from 'react-router-dom';
import { PATHS } from '@/app/router/paths';
import { SignOutScreen } from '@/features/platform/account';

export default function SignOutPage() {
  const navigate = useNavigate();

  return <SignOutScreen onCancel={() => void navigate(-1)} onSignedOut={() => void navigate(PATHS.auth.signIn, { replace: true })} />;
}
