import { useParams } from 'react-router-dom';
import { GraduateSchoolCorrectionCycleOperations } from '@/features/examination/graduate-school';

export default function CorrectionCyclePage() {
  const { caseId, cycleId } = useParams();
  return <GraduateSchoolCorrectionCycleOperations caseId={caseId ?? ''} cycleId={cycleId ?? ''} />;
}
