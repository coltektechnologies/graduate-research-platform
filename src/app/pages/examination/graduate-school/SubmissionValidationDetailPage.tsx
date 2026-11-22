import { useParams } from 'react-router-dom';
import { GraduateSchoolSubmissionValidationDetail } from '@/features/examination/graduate-school';

export default function SubmissionValidationDetailPage() {
  const { caseId } = useParams();
  return <GraduateSchoolSubmissionValidationDetail caseId={caseId ?? ''} />;
}
