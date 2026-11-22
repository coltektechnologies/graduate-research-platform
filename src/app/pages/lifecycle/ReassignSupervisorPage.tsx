import { useParams } from 'react-router-dom';
import { GraduateSchoolReassignSupervisor } from '@/features/examination/graduate-school';

export default function ReassignSupervisorPage() {
  const { caseId = '', supervisorId = '' } = useParams();
  return <GraduateSchoolReassignSupervisor caseId={caseId} supervisorId={supervisorId} />;
}
