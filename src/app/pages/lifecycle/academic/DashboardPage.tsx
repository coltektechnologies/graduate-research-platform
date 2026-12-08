import { AcademicDashboardScreen } from '@/features/lifecycle/academic-workspace';
import { ACADEMIC_LINKS } from './links';

export default function DashboardPage() {
  return <AcademicDashboardScreen links={ACADEMIC_LINKS} />;
}
