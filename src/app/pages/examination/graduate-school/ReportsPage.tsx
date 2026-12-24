import { ReportsScreen } from '@/features/platform/institution-admin';
import { GRADUATE_SCHOOL_REPORT_LINKS } from './reportLinks';

/** Operational reports, scoped by the backend to what this person may see. */
export default function ReportsPage() {
  return <ReportsScreen links={GRADUATE_SCHOOL_REPORT_LINKS} />;
}
