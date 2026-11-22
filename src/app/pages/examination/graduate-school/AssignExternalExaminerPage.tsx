import { useParams } from 'react-router-dom';
import { GraduateSchoolAssignExternalExaminer } from '@/features/examination/graduate-school';

export default function AssignExternalExaminerPage() {
  const { caseId = '' } = useParams();
  return <GraduateSchoolAssignExternalExaminer caseId={caseId} />;
}
