import { HelpHomeScreen } from '@/features/platform/help-support';
import { HELP_LINKS } from './links';

export default function HelpHomePage() {
  return <HelpHomeScreen links={HELP_LINKS} />;
}
