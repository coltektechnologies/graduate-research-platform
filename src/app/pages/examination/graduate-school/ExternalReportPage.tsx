import { useParams } from 'react-router-dom';
import { GraduateSchoolExternalReportProcessing } from '@/features/examination/graduate-school';

export default function ExternalReportPage() {
  const { caseId } = useParams();
  return <GraduateSchoolExternalReportProcessing caseId={caseId ?? ''} />;
}
