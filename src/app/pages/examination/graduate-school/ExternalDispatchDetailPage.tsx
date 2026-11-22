import { useParams } from 'react-router-dom';
import { GraduateSchoolExternalDispatchDetail } from '@/features/examination/graduate-school';

export default function ExternalDispatchDetailPage() {
  const { caseId } = useParams();
  return <GraduateSchoolExternalDispatchDetail caseId={caseId ?? ''} />;
}
