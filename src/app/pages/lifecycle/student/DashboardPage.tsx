import { StudentDashboardScreen } from '@/features/lifecycle/students';
import { STUDENT_LINKS } from './links';

export default function DashboardPage() {
  return <StudentDashboardScreen links={STUDENT_LINKS} />;
}
