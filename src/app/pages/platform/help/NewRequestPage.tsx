import { NewRequestScreen } from '@/features/platform/help-support';
import { useBackendErrors } from '@/app/router/routes/platform/useBackendErrors';
import { HELP_LINKS } from './links';

export default function NewRequestPage() {
  useBackendErrors();
  return <NewRequestScreen links={HELP_LINKS} />;
}
