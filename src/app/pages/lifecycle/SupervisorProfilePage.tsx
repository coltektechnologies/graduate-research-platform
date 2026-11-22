import { useParams } from 'react-router-dom';
import { GraduateSchoolSupervisorProfile } from '@/features/examination/graduate-school';

export default function SupervisorProfilePage() {
  const { supervisorId = '' } = useParams();
  return <GraduateSchoolSupervisorProfile supervisorId={supervisorId} />;
}
