import { AcademicContextScreen } from '@/features/platform/account';
import { useBackendErrors } from '@/app/router/routes/platform/useBackendErrors';

export default function AcademicContextPage() {
  useBackendErrors();
  return <AcademicContextScreen />;
}
