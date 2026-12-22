import { useNavigate } from 'react-router-dom';
import { PATHS } from '@/app/router/paths';
import { OfficialChangeScreen } from '@/features/platform/account';
import { useBackendErrors } from '@/app/router/routes/platform/useBackendErrors';

export default function OfficialChangePage() {
  useBackendErrors();
  const navigate = useNavigate();

  return <OfficialChangeScreen links={{ profile: PATHS.account.profile }} onSubmitted={() => void navigate(PATHS.account.profile)} />;
}
