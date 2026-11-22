import { useParams } from 'react-router-dom';
import { GraduateSchoolStudentProfile } from '@/features/examination/graduate-school';

export default function StudentProfilePage() {
  const { studentId } = useParams();
  return <GraduateSchoolStudentProfile studentId={studentId ?? ''} />;
}
