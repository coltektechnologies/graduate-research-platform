import { useParams } from 'react-router-dom';
import { GraduateSchoolAcademicFinalApproval } from '@/features/examination/graduate-school';

export default function FinalApprovalPage() {
  const { caseId } = useParams();
  return <GraduateSchoolAcademicFinalApproval caseId={caseId ?? ''} />;
}
