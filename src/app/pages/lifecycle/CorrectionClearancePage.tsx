import { useParams } from 'react-router-dom';
import { GraduateSchoolPostDefenseCorrectionClearance } from '@/features/examination/graduate-school';

export default function CorrectionClearancePage() {
  const { caseId } = useParams();
  return <GraduateSchoolPostDefenseCorrectionClearance key={caseId} caseId={caseId ?? ''} />;
}
