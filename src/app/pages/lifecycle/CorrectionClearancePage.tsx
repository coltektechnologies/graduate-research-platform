import { useParams } from 'react-router-dom';
import { GraduateSchoolPostDefenseCorrectionClearance } from '@/features/examination/graduate-school';

export default function CorrectionClearancePage() {
  const { caseId, defenseId } = useParams();
  return <GraduateSchoolPostDefenseCorrectionClearance caseId={caseId ?? defenseId ?? ''} />;
}
