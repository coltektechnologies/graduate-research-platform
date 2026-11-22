import { NewRequestScreen } from '@/features/platform/help-support';
import { HELP_LINKS } from './links';

export default function NewRequestPage() {
  return <NewRequestScreen links={HELP_LINKS} />;
}
