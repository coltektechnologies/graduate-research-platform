import { useParams } from 'react-router-dom';
import { GraduateSchoolPostDefenseCycle } from '@/features/examination/graduate-school';

export default function PostDefenseCorrectionPage() {
  const { cycleId } = useParams();
  return <GraduateSchoolPostDefenseCycle key={cycleId} cycleId={cycleId ?? ''} />;
}
