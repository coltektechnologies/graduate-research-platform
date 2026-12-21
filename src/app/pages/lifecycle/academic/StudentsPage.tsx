import { AcademicStudentsScreen } from '@/features/lifecycle/academic-workspace';
import { ACADEMIC_LINKS } from './links';

export default function StudentsPage() {
  return <AcademicStudentsScreen links={ACADEMIC_LINKS} />;
}
