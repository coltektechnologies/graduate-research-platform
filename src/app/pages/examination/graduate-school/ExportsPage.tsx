import { ExportsScreen } from '@/features/platform/institution-admin';
import { GRADUATE_SCHOOL_REPORT_LINKS } from './reportLinks';

/** Export jobs for the reports this person may see. */
export default function ExportsPage() {
  return <ExportsScreen links={GRADUATE_SCHOOL_REPORT_LINKS} />;
}
