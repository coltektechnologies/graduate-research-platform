import { useParams } from 'react-router-dom';
import { GraduateSchoolAssignSupervisors } from '@/features/examination/graduate-school';

export default function AssignSupervisorsPage() {
  const { caseId = '' } = useParams();
  return <GraduateSchoolAssignSupervisors caseId={caseId} />;
}
