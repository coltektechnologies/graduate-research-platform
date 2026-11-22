import { RequestsScreen } from '@/features/platform/help-support';
import { HELP_LINKS } from './links';

export default function RequestsPage() {
  return <RequestsScreen links={HELP_LINKS} />;
}
