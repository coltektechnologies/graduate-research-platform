import { useParams } from 'react-router-dom';
import { GraduateSchoolResearchCaseDetail } from '@/features/examination/graduate-school';

export default function ResearchCaseDetailPage() {
  const { caseId } = useParams();
  return <GraduateSchoolResearchCaseDetail caseId={caseId ?? ''} />;
}
