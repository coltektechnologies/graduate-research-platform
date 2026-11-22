import { useParams } from 'react-router-dom';
import { GraduateSchoolAddEnrolment } from '@/features/examination/graduate-school';

export default function AddEnrolmentPage() {
  const { studentId } = useParams();
  return <GraduateSchoolAddEnrolment studentId={studentId} />;
}
